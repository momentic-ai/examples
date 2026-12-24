# Momentic examples

This repository contains working Momentic setups for web, Android, iOS,
multi-project workspaces, and common CI systems. Every project uses the `qa`
version pinned in the root [`package.json`](package.json), V2 test files, and AI Action V3
shorthand.

## Prerequisites

- Node.js 22.12 or later in the Node.js 22 line, or Node.js 24 or later
- npm 10.9.2 or a compatible npm 10 release
- A `MOMENTIC_API_KEY` for test execution and AI commands. If you don't have a
  workspace, [sign up for Momentic](https://app.momentic.ai/signup). Then follow
  the [API key setup guide](https://momentic.ai/docs/account/api-keys-and-team#api-keys).
- An Android or iOS target for mobile tests, either in Momentic Cloud or on a
  local emulator

Install the CLI and both runtime packs from the repository root:

```bash
npm ci
npx qa install web
npx qa install mobile
```

You can skip a pack if you don't need it. The first command that uses a missing
pack downloads it automatically.

| Command | Purpose |
| --- | --- |
| `npx qa web` | Run, lint, select, classify, and triage web tests |
| `npx qa mobile` | Run and lint Android and iOS tests |
| `npx qa start` | Start a Mo QA session |

Set your API key before running tests:

```bash
export MOMENTIC_API_KEY=your_api_key_here
```

Lint every example from the repository root:

```bash
npm run lint
```

You can also lint one group:

```bash
npm run lint:web
npm run lint:mobile
npm run lint:workspace
```

## Web examples

The web examples use the [Next.js Commerce demo store](https://nextjs-commerce.vercel.app/)
and [Momentic CRM](https://momentic-demo-crm.vercel.app/).

| Example | Description |
| --- | --- |
| [`add-products-to-cart.test.yaml`](web/add-products-to-cart.test.yaml) | Calls a shared module twice, changes quantity, and checks the cart subtotal |
| [`search-and-cart-behavior.test.yaml`](web/search-and-cart-behavior.test.yaml) | Searches for a hoodie, opens the product, and checks the cart |
| [`input-from-csv-test.test.yaml`](web/input-from-csv-test.test.yaml) | Declares input defaults and accepts rows from `data/inputs.csv` |
| [`create-company.test.yaml`](web/create-company.test.yaml) | Checks the initial list with a run assertion, fills and submits the form in one AI action, then verifies that Orbital Freight appears |
| [`autoheal-test-authorship-demo.test.yaml`](web/autoheal-test-authorship-demo.test.yaml) | Intentionally fails so classification and triage have a test-authorship issue to inspect |
| [`add-product-to-cart.module.yaml`](web/add-product-to-cart.module.yaml) | Reusable product search and add-to-cart module |

Install Chromium once, then run a web test:

```bash
cd web
npx qa web install-browsers chromium
npx qa web run add-products-to-cart.test.yaml
```

The CRM example uses [FFmpeg](https://ffmpeg.org/download.html) to check the
run recording. Before running it or the full web suite, install FFmpeg
(`brew install ffmpeg` on macOS or `sudo apt-get install ffmpeg` on Ubuntu)
and verify that `ffmpeg -version` works.

Run the normal web examples together. This excludes the intentional triage
failure:

```bash
npx qa web run --exclude autoheal-test-authorship-demo
```

Run the CSV example with the included fixture:

```bash
npx qa web run --input-csv data/inputs.csv input-from-csv-test.test.yaml
```

The CSV headers match the test parameters:

```csv
QUERY,PRODUCT
shirt,Desert T-shirt
```

## Android examples

| Example | Description |
| --- | --- |
| [`android-contacts.test.yaml`](android/android-contacts.test.yaml) | Creates a contact and checks its company and phone details |
| [`android-google-maps.test.yaml`](android/android-google-maps.test.yaml) | Searches for restaurants with a shared module and checks directions and reviews |
| [`search-restaurants.module.yaml`](android/search-restaurants.module.yaml) | Reusable cuisine and city search module |

Run a test on the mobile target configured for your Momentic account:

```bash
cd android
npx qa mobile run android-contacts.test.yaml
```

Run the Google Maps example:

```bash
npx qa mobile run android-google-maps.test.yaml
```

The Google Maps test uses the `google-maps` asset channel and the `latest` tag.
Change `defaultChannel` and `defaultTag` in the test if your account uses
different asset names.

For a local Android Virtual Device (AVD), provide its ID and an APK when the
test needs an app that is not already installed:

```bash
npx qa mobile run android-google-maps.test.yaml \
  --local-avd-id Pixel_8_API_35 \
  --local-apk-path /absolute/path/to/app.apk
```

## iOS examples

| Example | Description |
| --- | --- |
| [`dime-app.test.yaml`](ios/dime-app.test.yaml) | Completes onboarding, records an expense, and checks settings |

Run the Dime example on the mobile target configured for your Momentic account:

```bash
cd ios
npx qa mobile run dime-app.test.yaml
```

The Dime test uses the `dime` asset channel. For a local simulator, provide a
device type, runtime, and app path:

```bash
npx qa mobile run dime-app.test.yaml \
  --local-ios-device-type "iPhone 16 Pro" \
  --local-ios-version 26.4 \
  --local-app-path /absolute/path/to/Dime.app
```

## Multi-project workspace

The workspace shows three Momentic projects sharing one root dependency
installation:

| Project | Description |
| --- | --- |
| [`apps/dashboard`](multi-project-workspace/apps/dashboard) | Opens a Next.js Commerce demo store product from its own config |
| [`apps/marketing`](multi-project-workspace/apps/marketing) | Reads values from an env file, interpolation, and the shell |
| [`qa`](multi-project-workspace/qa) | Calls a module from `common/` against Practice Test Automation |

Install Chromium from the workspace, then run each project:

```bash
cd multi-project-workspace
npx qa web install-browsers chromium
```

Run the marketing project by name:

```bash
VAR_FROM_SHELL=test-var-from-shell \
  npx qa web run -f marketing
```

Run the QA project with an explicit config:

```bash
npx qa web run -c qa/momentic.config.yaml
```

Run the dashboard project from its directory:

```bash
cd apps/dashboard
npx qa web run
```

## AI test selection

AI test selection reads the current Git diff and returns the tests affected by
the change. Fetch the base branch history before running it locally:

```bash
git fetch origin main
cd web
npx qa web ai select --base origin/main
```

To select and run tests in one command:

```bash
npx qa web run --ai-select --exclude autoheal-test-authorship-demo
```

The examples include two GitHub Actions implementations:

- `test-ai-select.yml` selects and runs tests in one job.
- `test-ai-select-dynamic.yml` converts the JSON selection into a dynamic
  shard matrix.

AI test selection and App Graph are in alpha.
[Contact Momentic](https://momentic.ai/sales) to request access.

## Classification and triage

The web config enables in-run failure classification. Run the intentional
test-authorship failure and save its artifacts:

```bash
cd web
npx qa web run autoheal-test-authorship-demo.test.yaml \
  --output-dir test-results/triage-demo
```

Run triage against those artifacts:

```bash
npx qa web ai triage test-results/triage-demo
```

The Buildkite example wraps these commands in
[`local-triage-demo.sh`](.buildkite/scripts/local-triage-demo.sh):

```bash
.buildkite/scripts/local-triage-demo.sh
```

## Sharding and result merging

Run one half of the web suite:

```bash
cd web
npx qa web run \
  --exclude autoheal-test-authorship-demo \
  --shard-index 1 \
  --shard-count 2 \
  --output-dir test-results/shard-1
```

Run the second half by changing both `1` values to `2`. Merge the completed
result directories from the `web` directory:

```bash
npx qa web results merge test-results \
  --output-dir test-results/merged
npx qa web results upload test-results/merged
```

The `test-pr-sharding.yml` workflow runs both shards as a matrix, downloads
their artifacts, merges them, and uploads one result set.

## Create a new project

Run the latest wizard from the project directory:

```bash
npx @momentic/wizard@latest
```

Choose web, Android, or iOS when prompted. The wizard writes a commented
`momentic.config.yaml` with the latest supported setup options.

## Run Mo

The root `qa` package provides the Mo CLI. Sign in once, then start a session
with a concrete testing task:

```bash
npx qa login
npx qa start "Test the checkout flow and report reproducible bugs"
```

Use the session ID returned by `start` to inspect or wait for the run:

```bash
npx qa status SESSION_ID
npx qa wait SESSION_ID
npx qa report SESSION_ID
```

## CI examples

| File | What it demonstrates |
| --- | --- |
| [`.github/workflows/test-pr.yml`](.github/workflows/test-pr.yml) | Web and Android tests on pull requests |
| [`.github/workflows/test-prod.yml`](.github/workflows/test-prod.yml) | Cloud web queueing and Android runs on `main` |
| [`.github/workflows/test-pr-inputs.yml`](.github/workflows/test-pr-inputs.yml) | CSV inputs |
| [`.github/workflows/test-pr-multi-project.yml`](.github/workflows/test-pr-multi-project.yml) | Multiple configs with one root install |
| [`.github/workflows/test-pr-sharding.yml`](.github/workflows/test-pr-sharding.yml) | Parallel shards and result merging |
| [`.github/workflows/test-ai-select.yml`](.github/workflows/test-ai-select.yml) | AI test selection and focused execution |
| [`.github/workflows/test-ai-select-dynamic.yml`](.github/workflows/test-ai-select-dynamic.yml) | AI-selected dynamic matrix shards |
| [`.github/workflows/test-ai-heal-demo.yml`](.github/workflows/test-ai-heal-demo.yml) | Classification and triage |
| [`.github/workflows/test-amazon-linux.yml`](.github/workflows/test-amazon-linux.yml) | Amazon Linux runner setup |
| [`.circleci/config.yml`](.circleci/config.yml) | CircleCI web test execution |
| [`.buildkite/triage-demo.yml`](.buildkite/triage-demo.yml) | Buildkite classification and triage |
| [`bitrise.yml`](bitrise.yml) | Bitrise mobile test execution |

The [shared GitHub Actions setup](.github/actions/setup-qa/action.yml) runs
`npm ci` at the repository root and installs the pack each job needs. It caches
only that pack, not the credentials in `~/.momentic`. Web jobs that run tests
install Chromium separately.
