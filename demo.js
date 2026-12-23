const STEPS = ["Oportunidad", "Presupuesto", "Pedido", "Compra", "Entrega"];
const ESTIMATED_COST = 28;

const initialState = () => ({
  step: 0,
  lost: false,
  quantity: 20,
  price: 45,
  cost: ESTIMATED_COST,
  log: ["Oportunidad creada."],
});

// Las líneas que empiezan por ">" se muestran resaltadas.
const CODE = {
  Oportunidad: {
    note: "El presupuesto nace enlazado a la oportunidad, sin volver a escribir los datos del cliente.",
    source: `
class CrmLead(models.Model):
    _inherit = "crm.lead"

    def action_create_quotation(self):
        self.ensure_one()
        return self.env["sale.order"].create({
>            "partner_id": self.partner_id.id,
>            "opportunity_id": self.id,
        })`,
  },
  Presupuesto: {
    note: "El margen depende de la cantidad, el precio y el coste. Si cambia uno, Odoo lo recalcula.",
    source: `
class SaleOrderLine(models.Model):
    _inherit = "sale.order.line"

    unit_cost = fields.Float()
    margin_amount = fields.Monetary(
        compute="_compute_margin_amount",
    )

>    @api.depends("price_subtotal", "product_uom_qty",
>                 "unit_cost")
    def _compute_margin_amount(self):
        for line in self:
            cost = line.unit_cost * line.product_uom_qty
            line.margin_amount = line.price_subtotal - cost`,
  },
  Pedido: {
    note: "Al confirmar el pedido se prepara también la compra al proveedor.",
    source: `
class SaleOrder(models.Model):
    _inherit = "sale.order"

    def action_confirm(self):
        res = super().action_confirm()
        for order in self:
>            order._create_purchase_order()
        return res`,
  },
  Compra: {
    note: "El coste deja de ser una estimación: se toma de la compra real y el margen se actualiza solo.",
    source: `
class SaleOrderLine(models.Model):
    _inherit = "sale.order.line"

    unit_cost = fields.Float(
        compute="_compute_unit_cost",
    )

>    @api.depends("purchase_line_ids.price_unit",
>                 "product_id.standard_price")
    def _compute_unit_cost(self):
        for line in self:
            purchase = line.purchase_line_ids[:1]
>            line.unit_cost = (
>                purchase.price_unit
>                or line.product_id.standard_price
>            )`,
  },
  Entrega: {
    note: "Al validar la entrega, queda anotada en el historial del pedido.",
    source: `
class StockPicking(models.Model):
    _inherit = "stock.picking"

    def _action_done(self):
        res = super()._action_done()
        for picking in self.filtered("sale_id"):
            if picking.picking_type_code == "outgoing":
>                picking.sale_id.message_post(
>                    body=_("Pedido entregado."),
>                )
        return res`,
  },
  Perdida: {
    note: "Al perder la oportunidad se cancelan sus presupuestos, para que no quede ninguno abierto por error.",
    source: `
class CrmLead(models.Model):
    _inherit = "crm.lead"

    def action_set_lost(self, **values):
        res = super().action_set_lost(**values)
        quotations = self.order_ids.filtered(
            lambda order: order.state in ("draft", "sent")
        )
>        quotations._action_cancel()
        return res`,
  },
};

const NEXT_ACTIONS = [
  { label: "Crear presupuesto", log: "Presupuesto creado desde la oportunidad." },
  { label: "Confirmar pedido", log: "Pedido confirmado. Compra al proveedor preparada." },
  { label: "Ver la compra", log: "Compra enviada al proveedor." },
  { label: "Recibir y entregar", log: "Mercancía recibida y entregada al cliente." },
];

const demo = document.querySelector("#demo-app");
const find = (name) => demo.querySelector(`[data-demo="${name}"]`);
const euros = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });
const percent = new Intl.NumberFormat("es-ES", { style: "percent", maximumFractionDigits: 1 });

let state = initialState();

function renderSteps() {
  find("steps").replaceChildren(
    ...STEPS.map((name, index) => {
      const item = document.createElement("li");
      item.textContent = name;
      if (index < state.step) item.className = "done";
      if (index === state.step) item.setAttribute("aria-current", "step");
      return item;
    }),
  );
}

function renderFigures() {
  const total = state.quantity * state.price;
  const margin = total - state.quantity * state.cost;
  find("total").textContent = euros.format(total);
  find("margin").textContent = euros.format(margin);
  find("rate").textContent = total > 0 ? `${percent.format(margin / total)} de la venta` : "";
  find("margin-box").classList.toggle("negative", margin < 0);
  find("cost-label").textContent = state.step < 3 ? "Coste estimado por unidad" : "Coste real por unidad";
  find("cost-value").textContent = euros.format(state.cost);
}

function renderCode() {
  const { note, source } = CODE[state.lost ? "Perdida" : STEPS[state.step]];
  find("note").textContent = note;
  find("code").replaceChildren(
    ...source.trim().split("\n").map((line) => {
      const highlighted = line.startsWith(">");
      const row = document.createElement(highlighted ? "mark" : "span");
      row.textContent = `${highlighted ? line.slice(1) : line}\n`;
      return row;
    }),
  );
}

function renderLog() {
  const list = find("log");
  // Solo se añaden las entradas nuevas, para que el lector de pantalla no repita el historial.
  if (list.children.length > state.log.length) list.replaceChildren();
  state.log.slice(list.children.length).forEach((message) => {
    const item = document.createElement("li");
    item.textContent = message;
    list.append(item);
  });
}

function render() {
  const finished = state.lost || state.step === STEPS.length - 1;
  renderSteps();
  renderFigures();
  renderCode();
  renderLog();
  find("status").textContent = state.lost ? "Perdida" : STEPS[state.step];
  demo.classList.toggle("lost", state.lost);
  find("quantity").disabled = state.lost || state.step !== 1;
  find("price").disabled = state.lost || state.step !== 1;
  find("cost").disabled = state.lost || state.step !== 3;
  find("next").textContent = finished ? "Empezar de nuevo" : NEXT_ACTIONS[state.step].label;
  find("lose").hidden = state.lost || state.step > 1;
  find("hint").textContent = state.lost
    ? "La oportunidad se ha perdido y ya no se puede avanzar."
    : [
        "Crea el presupuesto o márcala como perdida.",
        "Cambia la cantidad o el precio y mira el margen.",
        "La venta está confirmada. Falta comprar la mercancía.",
        "Mueve el coste del proveedor y mira el margen.",
        "Pedido entregado. Este es el margen final.",
      ][state.step];
}

function reset() {
  state = initialState();
  find("quantity").value = state.quantity;
  find("price").value = state.price;
  find("cost").value = state.cost;
  find("log").replaceChildren();
}

find("next").addEventListener("click", () => {
  if (state.lost || state.step === STEPS.length - 1) {
    reset();
  } else {
    state.log.push(NEXT_ACTIONS[state.step].log);
    state.step += 1;
  }
  render();
});

find("lose").addEventListener("click", () => {
  state.log.push(state.step === 0 ? "Oportunidad perdida." : "Oportunidad perdida. Presupuesto cancelado.");
  state.lost = true;
  render();
  find("next").focus();
});

for (const name of ["quantity", "price", "cost"]) {
  const input = find(name);
  input.addEventListener("input", () => {
    const value = input.valueAsNumber;
    if (Number.isNaN(value)) return;
    state[name] = Math.min(Math.max(value, Number(input.min)), Number(input.max));
    renderFigures();
  });
  input.addEventListener("change", () => {
    input.value = state[name];
  });
}

reset();
render();
demo.hidden = false;
