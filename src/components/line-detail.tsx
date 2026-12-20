import { PROVIDER_INFO, QUALITY_LABELS, TASK_LABELS, TIER_LABELS, evidenceFor, getModel, priceFor } from "@/lib/catalog";
import { LEVERS, LEVER_LABELS, type LineResult, type ModelOption } from "@/lib/engine";
import { compactCount, count, rate, usd } from "@/lib/format";

const MAX_HEADROOM = 50;

function headroomText(option: ModelOption): string | null {
  if (option.outputHeadroom === null) return null;
  const times = option.outputHeadroom > MAX_HEADROOM ? `${MAX_HEADROOM}+` : option.outputHeadroom.toFixed(1);
  return `Still cheaper than today even if it writes ${times} times more output.`;
}

function OptionRow({ option, result, pricedOn }: { option: ModelOption; result: LineResult; pricedOn: string }) {
  const model = getModel(option.modelId);
  const price = priceFor(model, result.line.inputTokens, pricedOn);
  const evidence = evidenceFor(option.modelId, result.line.task)[0];
  const headroom = headroomText(option);
  return (
    <li className={`grid gap-x-6 gap-y-2 border-t border-rule py-4 sm:grid-cols-[13rem_7rem_1fr] ${option.recommended ? "bg-save-soft/60 -mx-4 px-4 sm:-mx-6 sm:px-6" : ""}`}>
      <div>
        <p className="font-bold">{model.label}</p>
        <p className="text-sm text-muted">{PROVIDER_INFO[model.provider].label}</p>
        {option.recommended && <p className="mt-1 text-sm font-bold text-save">Recommended</p>}
      </div>
      <div className="flex items-baseline gap-x-3 sm:block">
        <p className="font-bold">{usd(option.monthlyCost)}/mo</p>
        <p className="text-sm text-muted">
          {rate(price.input)} in, {rate(price.output)} out
        </p>
      </div>
      <div className="max-w-prose text-[0.95rem]">
        <p>
          <span className="font-semibold">{TIER_LABELS[option.tier]}</span>
          {evidence && (
            <>
              {" "}
              (
              <a className="link" href={evidence.url} rel="noopener">
                {evidence.metric}: {count(evidence.score)}
              </a>
              )
            </>
          )}
          . {option.tradeOff}
        </p>
        {headroom && <p className="mt-1 text-sm text-muted">{headroom}</p>}
      </div>
    </li>
  );
}

export function LineDetail({ result, pricedOn }: { result: LineResult; pricedOn: string }) {
  const { line } = result;
  const current = getModel(line.modelId);
  const saves = result.savings >= 0.01;
  return (
    <article className="sheet p-4 sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
        <div>
          <h3 className="text-xl font-bold">{line.name}</h3>
          <p className="mt-1 text-sm text-muted">
            {TASK_LABELS[line.task]}, {compactCount(line.requestsPerMonth)} requests a month, {count(line.inputTokens)} tokens in and{" "}
            {count(line.outputTokens)} out. {QUALITY_LABELS[line.quality]}.
          </p>
        </div>
        <p className="text-right">
          <span className="block text-xl font-bold">
            {saves ? (
              <>
                <s className="struck font-normal text-muted">{usd(result.currentCost)}</s> {usd(result.optimisedCost)}
              </>
            ) : (
              usd(result.currentCost)
            )}
          </span>
          <span className={`text-sm font-semibold ${saves ? "text-save" : "text-muted"}`}>
            {saves ? `Saves ${usd(result.savings)} a month` : "No change recommended"}
          </span>
        </p>
      </header>

      {result.warnings.map((warning) => (
        <p key={warning} className="mt-4 rounded bg-over-soft px-3 py-2 text-[0.95rem]">
          <span className="font-bold text-over">Heads up: </span>
          {warning}
        </p>
      ))}

      <div className="mt-5 max-w-prose">
        <p className="font-semibold">
          {current.label}
          {result.steps.length > 0 && " today. Recommended change:"}
        </p>
        {result.steps.length > 0 && (
          <ol className="mt-1 list-decimal pl-5">
            {result.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        )}
        <p className="mt-2">{result.reason}</p>
        {result.routing && !result.routing.counted && (
          <p className="mt-2 text-[0.95rem] text-muted">
            Not counted: sending the easiest {Math.round(result.routing.easyShare * 100)}% to {getModel(result.routing.modelId).label} would save{" "}
            {usd(result.routing.savings)} more, but you asked for frontier quality on every request.
          </p>
        )}
      </div>

      <h4 className="mt-6 pb-2 font-bold">Models compared, with every other saving applied</h4>
      <ul>
        {result.options.map((option) => (
          <OptionRow key={option.modelId} option={option} result={result} pricedOn={pricedOn} />
        ))}
      </ul>

      <details className="mt-2 border-t border-rule pt-3">
        <summary className="cursor-pointer py-1 font-semibold">What each lever would save by itself</summary>
        <dl className="mt-2 grid max-w-md grid-cols-[1fr_auto] gap-x-6 gap-y-1">
          {LEVERS.map((lever) => (
            <div key={lever} className="contents">
              <dt>{LEVER_LABELS[lever]}</dt>
              <dd className="text-right font-semibold">{usd(result.alone[lever])}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 max-w-prose text-sm text-muted">
          These overlap, so they don&apos;t add up. Caching on {current.label} is worth nothing once you stop using {current.label}.
        </p>
      </details>
    </article>
  );
}
