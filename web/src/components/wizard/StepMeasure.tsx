import type { WizardData } from "../NewExperimentWizard.js";
import { ApiConfigForm } from "../ApiConfigForm.js";

interface Props {
  data: WizardData;
  update: (partial: Partial<WizardData>) => void;
}

export function StepMeasure({ data, update }: Props) {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm text-zinc-400">
          Configure the API endpoint used to <strong className="text-zinc-300">measure</strong> your metric.
          After each variant is deployed, this endpoint is called to get the metric value.
        </p>
        <p className="text-xs text-zinc-500 mt-1">
          Example: a GET request to your analytics API that returns <code className="text-zinc-400">{"{ data: { reply_rate: 0.12 } }"}</code>
        </p>
      </div>

      <ApiConfigForm
        label="Measurement API"
        value={data.measure_api}
        onChange={(measure_api) => update({ measure_api })}
      />

      <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3 text-xs text-blue-300">
        <strong>Using Dry Run?</strong> You can skip this step entirely. In dry run mode, metrics are simulated with random values so you can validate the loop works before connecting real APIs. You can always come back and configure this later.
      </div>
    </div>
  );
}
