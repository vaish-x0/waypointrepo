import { planGoals } from "../../finance_engine/engine.ts";
import { asha } from "../../datasets/asha.ts";

const rupees = (p: number) => "₹" + Math.ceil(p / 100).toLocaleString("en-IN");
const words = { comfortable: "Comfortable", tight: "Tight", not_feasible: "Not feasible yet" };

export default function Overview() {
  const plan = planGoals(asha.goals, asha.surplus, { annualReturn: 0, annualInflation: 0 });
  const total = plan.reduce((sum, g) => sum + g.monthly, 0);
  return (
    <main>
      <h1>{asha.name}, set aside {rupees(total)} this month.</h1>
      {plan.map((g) => (
        <section key={g.id} style={{ "--c": `var(--${g.id})` } as React.CSSProperties}>
          <h2>{g.name}</h2>
          <div>{rupees(g.monthly)} a month for {g.months} months. {words[g.status]}.</div>
          <div className="line" role="img" aria-label={`${g.months} monthly stops to ${g.name}`}>
            {Array.from({ length: g.months + 1 }, (_, i) => <span key={i} className="stop" />)}
          </div>
        </section>
      ))}
      <p>Sample data. Assumes no investment return or inflation. Educational, not investment advice.</p>
    </main>
  );
}
