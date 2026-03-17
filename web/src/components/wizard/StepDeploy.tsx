import type { WizardData } from "../NewExperimentWizard.js";
import { ApiConfigForm } from "../ApiConfigForm.js";

interface Props {
  data: WizardData;
  update: (partial: Partial<WizardData>) => void;
}

export function StepDeploy({ data, update }: Props) {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm text-zinc-400">
          Configure the API endpoint used to <strong className="text-zinc-300">deploy</strong> content variants.
          Each run, both the baseline and challenger content are sent here before measurement.
        </p>
        <p className="text-xs text-zinc-500 mt-1">
          Example: a POST request to your email tool's API, CMS, or ad platform that updates the live content.
        </p>
      </div>

      <ApiConfigForm
        label="Deployment API"
        value={data.deploy_api}
        onChange={(deploy_api) => update({ deploy_api })}
      />

      <div className="bg-zinc-800/50 rounded-lg p-3 text-xs text-zinc-500 space-y-1">
        <p><strong className="text-zinc-400">How content gets deployed:</strong></p>
        <p>Use <code className="text-zinc-400 bg-zinc-800 px-1 rounded">{"{{content}}"}</code> in your body template as a placeholder. The system replaces it with the actual content before sending.</p>
        <p>Example body: <code className="text-zinc-400 bg-zinc-800 px-1 rounded">{'{"email_body": "{{content}}"}'}</code></p>
      </div>

      <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3 text-xs text-blue-300">
        <strong>Using Dry Run?</strong> You can skip this step. Deployment is skipped in dry run mode.
      </div>
    </div>
  );
}
