# Process Large Route Matrices with Sequential API Calls

Process large Geoapify Route Matrix inputs by splitting them into smaller API request steps, sending requests sequentially, and combining partial responses into one final matrix result.

## Quick Summary

- Problem: Large source/target matrices exceed the per-request limits of the Geoapify Route Matrix API: up to `1000` pairs (`sources x targets`) and a sum of all source–target distances up to 300,000 km per regular call. Busy runs can also hit the plan's rate limit (HTTP 429).
- Solution: Split one large matrix into multiple smaller sub-matrices (`rows x cols`), request each sub-matrix sequentially, and merge all partial responses back into one final matrix. A step over the distance limit is split again; a 429 response is retried after a pause.
- Stack: HTML, CSS, JavaScript.
- APIs: [Geoapify Route Matrix API](https://www.geoapify.com/route-matrix-api/).

## What This Example Includes

- Built-in generated dataset (NYC area): 100 sources and 80 targets
- Optional JSON input loader (Geoapify Route Matrix request format)
- Matrix step size selector:
  - `optimal` (automatically finds `rows x cols` step sizes with the lowest estimated total API cost under the per-request `1000` element limit)
  - fixed (`10x10`, `20x30`)
  - custom
- Sequential step-by-step matrix processing
- Progress status (`processed / total steps`) with active API matrix size and the credits so far
- Retry on HTTP 429 (too many requests): up to 3 times, after `Retry-After` or 1 s, 2 s, 4 s
- Automatic split of a step whose distances add up to more than 300,000 km (HTTP 400 "Too long sum distance")
- Credit count of the run: matrix credits plus the distance surcharge
- Error logging without stopping the full run
- Matrix cell view switch (`time (s)` / `distance (m)`)
- Cell click-to-copy payload:
  - source
  - destination
  - time
  - distance
- Download final combined result as JSON

## Live Demo

[![Open in CodePen](https://img.shields.io/badge/Open%20in-CodePen-000000?style=for-the-badge&logo=codepen&logoColor=white)](https://codepen.io/editor/geoapify/pen/01a1a73f-0d62-7091-b16d-06b89abd1538)

## Screenshot

![Process Large Route Matrices with Sequential API Calls Screenshot](https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/matrix-api/calculate-big-matrices-sequential/screenshots/calculate-big-matrices-sequential-screenshot.png)

## Quick Start

Open [`src/index.html`](./src/index.html) in your browser.

No build step is required.

## Input and Output

- Input:
  - Built-in generated dataset or uploaded JSON in Route Matrix request format
  - Step size strategy (`optimal`, fixed, or custom)
- Output:
  - Live-filled matrix table
  - Per-step progress and API error logs
  - Combined final matrix response
  - Downloadable JSON result

## Matrix Step Size: `optimal`

When `optimal` is selected, the sample evaluates candidate API step sizes and picks the one with the lowest estimated total cost for the full matrix.

Cost per API request is estimated with the Geoapify formula:

`cost = max(sources, targets) × min(sources, targets, 10)`

How it works in this sample:

- Tries many valid `apiRequestRows x apiRequestCols` combinations
- Keeps only combinations where `rows x cols <= 1000`
- Simulates all required sub-matrix requests for each combination
- Sums request costs using the formula above
- Selects the combination with minimal total cost (and prefers larger step area on ties)

## Limits and Credits

From the [Route Matrix docs](https://apidocs.geoapify.com/docs/route-matrix/#pricing):

| Limit | Regular API call | Batch API call |
|-------|------------------|----------------|
| Matrix size (`sources x targets`) | Up to 1000 pairs | Up to 2000 pairs |
| Sum of all source–target distances | 300,000 km | 1,000,000 km |

A request over a limit returns `400 Bad Request` with an explanation. For the distance limit the message starts with `Too long sum distance`, and the sample then splits the step in two and requests both halves.

Credits of one request:

- **Matrix:** `max(sources, targets) × min(sources, targets, 10)`
- **Distance surcharge:** `floor(distance / 500000)` for every returned distance in meters: 1 credit per full 500 km
- `avoid` options and the Batch API `priority` change the price too; this sample uses neither.

Example from a live request: 2 sources in New York × 2 targets in Chicago, about 1,275 km each. Matrix: `max(2, 2) × min(2, 2, 10) = 4` credits. Distance surcharge: `floor(1275 / 500) = 2` credits per pair, 8 in total. The request costs 12 credits, and the sample shows `Credits: 4 for 1 request(s) + 8 distance surcharge = 12.`

The `optimal` step size minimizes the matrix credits. The distance surcharge doesn't depend on the step size: it depends only on the distances, so it is the same however the matrix is split.

## Project Structure

| File | Purpose |
|------|---------|
| `src/index.html` | Source HTML |
| `src/script.js` | Source JavaScript (splitting, sequential calls, merge, progress, exports) |
| `src/style.css` | Source CSS |

## Code Samples

### 1. Process Large Matrix Sequentially

This is the core function that makes the sample work like "one big matrix request", while internally splitting the input into multiple smaller Route Matrix API calls.

What it does:

- Creates a final response skeleton in Route Matrix API response format
- Splits large input into `apiRequestRows x apiRequestCols` sub-matrices
- Sends each sub-matrix request sequentially (`await` in nested loops), through `calculateStep(...)`, which splits a step over the distance limit
- Merges each partial response into the final matrix
- Calls `onStepProcessed(...)` for UI progress updates
- Calls `onError(...)` for per-step API errors without stopping the full process

```js
async function processLargeMatrixSequential(
  matrixApiRequestData,
  apiRequestRows,
  apiRequestCols,
  onStepProcessed,
  onError
) {
  const combinedResponse = createRouteMatrixResponseSkeleton(matrixApiRequestData);
  const { sources, targets, mode, units } = matrixApiRequestData;
  const rowCount = sources.length;
  const colCount = targets.length;
  let processedSteps = 0;

  for (let sourceIndexStart = 0; sourceIndexStart < rowCount; sourceIndexStart += apiRequestRows) {
    const stepSources = sources.slice(sourceIndexStart, sourceIndexStart + apiRequestRows);

    for (let targetIndexStart = 0; targetIndexStart < colCount; targetIndexStart += apiRequestCols) {
      const stepTargets = targets.slice(targetIndexStart, targetIndexStart + apiRequestCols);
      // One step = one API call, or several when its distances add up to more than the limit
      const stepSourcesToTargets = await calculateStep(stepSources, stepTargets, mode, units, (errorMessage) => {
        if (typeof onError === "function") {
          onError({ sourceIndexStart, targetIndexStart, errorMessage });
        }
      });

      for (let localSourceIndex = 0; localSourceIndex < stepSourcesToTargets.length; localSourceIndex += 1) {
        const row = stepSourcesToTargets[localSourceIndex];

        for (let localTargetIndex = 0; localTargetIndex < row.length; localTargetIndex += 1) {
          const cell = row[localTargetIndex];
          const globalSourceIndex = sourceIndexStart + localSourceIndex;
          const globalTargetIndex = targetIndexStart + localTargetIndex;

          combinedResponse.sources_to_targets[globalSourceIndex][globalTargetIndex] = {
            distance: cell?.distance ?? null,
            time: cell?.time ?? null,
            source_index: globalSourceIndex,
            target_index: globalTargetIndex,
          };
        }
      }

      processedSteps += 1;
      if (typeof onStepProcessed === "function") {
        onStepProcessed({
          processedSteps,
          sourceIndexStart,
          targetIndexStart,
          stepSourcesToTargets,
        });
      }
    }
  }

  return combinedResponse;
}
```

Related helper functions:

- `createRouteMatrixResponseSkeleton(...)` initializes an empty combined response in Geoapify Route Matrix API response format, so each step can be merged into correct indexes.

```js
function createRouteMatrixResponseSkeleton(matrixInputData) {
  const responseSources = matrixInputData.sources.map((point) => ({
    original_location: [point.lon, point.lat],
    location: [point.lon, point.lat],
  }));

  const responseTargets = matrixInputData.targets.map((point) => ({
    original_location: [point.lon, point.lat],
    location: [point.lon, point.lat],
  }));

  const sourcesToTargets = matrixInputData.sources.map((_, sourceIndex) =>
    matrixInputData.targets.map((__, targetIndex) => ({
      distance: null,
      time: null,
      source_index: sourceIndex,
      target_index: targetIndex,
    }))
  );

  return {
    mode: matrixInputData.mode,
    units: matrixInputData.units,
    distance_units: matrixInputData.units === "imperial" ? "miles" : "meters",
    sources: responseSources,
    targets: responseTargets,
    sources_to_targets: sourcesToTargets,
  };
}
```

### 2. Sending API Request

This function sends one Geoapify Route Matrix API request for a single sub-matrix (`sources` × `targets`) and returns `sources_to_targets`, which is later merged into the final combined matrix.

What it does:

- Builds request payload from source/target points
- Sends `POST` request to `https://api.geoapify.com/v1/routematrix`
- Retries HTTP 429 responses up to 3 times, after `Retry-After` or 1 s, 2 s, 4 s
- Validates HTTP status and throws detailed errors (with `error.status`) when the request fails
- Counts the credits of the request (see sample 4)
- Parses JSON response
- Validates `sources_to_targets` shape before returning
- Returns only `sources_to_targets` for merge logic in sample 1

> Note:
> Geoapify Route Matrix API supports additional request parameters and options.
> Examples: `type`, `avoids`, `delay`, `mode`, and other routing options described in the docs.
> Docs: [https://apidocs.geoapify.com/docs/route-matrix/](https://apidocs.geoapify.com/docs/route-matrix/).
> This code sample intentionally uses a minimal request payload to keep focus on the matrix split-and-merge workflow.

```js
async function callGeoapifyRouteMatrixApiSourcesToTargets(
  sources,
  targets,
  mode = "drive",
  units = "metric",
  apiKey = API_KEY_EXECUTION
) {
  const requestBody = {
    mode,
    units,
    sources: sources.map((point) => ({ location: [point.lon, point.lat] })),
    targets: targets.map((point) => ({ location: [point.lon, point.lat] })),
  };

  const requestUrl = `${ROUTE_MATRIX_API_URL}?apiKey=${encodeURIComponent(apiKey)}`;

  // HTTP 429: too many requests for the plan's rate limit. Wait and try again, a few times.
  let response;
  for (let attempt = 0; ; attempt += 1) {
    response = await fetch(requestUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
    });
    if (response.status !== 429 || attempt >= MAX_RETRIES_ON_429) {
      break;
    }
    const retryAfterSeconds = Number(response.headers.get("Retry-After"));
    const waitMs = retryAfterSeconds > 0 ? retryAfterSeconds * 1000 : 1000 * 2 ** attempt; // 1 s, 2 s, 4 s
    await new Promise((resolve) => setTimeout(resolve, waitMs));
  }
  const responseText = await response.text();

  if (!response.ok) {
    const error = new Error(`Route Matrix API request failed (${response.status}): ${responseText}`);
    error.status = response.status;
    throw error;
  }

  const responseData = JSON.parse(responseText);
  if (!Array.isArray(responseData.sources_to_targets)) {
    throw new Error("Route Matrix API response does not contain 'sources_to_targets'.");
  }

  countCredits(responseData.sources_to_targets, units);
  return responseData.sources_to_targets;
}
```

### 3. Split a Step over the Distance Limit

A regular call accepts at most 300,000 km as the sum of all source–target distances. Over that, the API answers `400` with a message like `Too long sum distance. Sum distance of all possible routes should not exceed 300000000 meters for a regular API call…`. `calculateStep(...)` then splits the longer side of the step in two, calculates both halves (splitting again if needed), and joins the rows back together:

```js
async function calculateStep(stepSources, stepTargets, mode, units, onError) {
  try {
    return await callGeoapifyRouteMatrixApiSourcesToTargets(stepSources, stepTargets, mode, units);
  } catch (error) {
    const canSplit = stepSources.length > 1 || stepTargets.length > 1;
    if (error.status === 400 && /Too long sum distance/i.test(error.message) && canSplit) {
      onError(`Distance limit exceeded for ${stepSources.length} x ${stepTargets.length}: splitting the step in two.`);

      if (stepTargets.length >= stepSources.length) {
        const half = Math.ceil(stepTargets.length / 2);
        const left = await calculateStep(stepSources, stepTargets.slice(0, half), mode, units, onError);
        const right = await calculateStep(stepSources, stepTargets.slice(half), mode, units, onError);
        return left.map((row, i) => row.concat(right[i]));
      }
      const half = Math.ceil(stepSources.length / 2);
      const top = await calculateStep(stepSources.slice(0, half), stepTargets, mode, units, onError);
      const bottom = await calculateStep(stepSources.slice(half), stepTargets, mode, units, onError);
      return top.concat(bottom);
    }

    onError(error.message);
    return stepSources.map(() => stepTargets.map(() => ({})));
  }
}
```

### 4. Count the Credits

Each successful request adds its matrix credits and the distance surcharge of the distances it returned:

```js
function countCredits(sourcesToTargets, units) {
  const rows = sourcesToTargets.length;
  const cols = rows ? sourcesToTargets[0].length : 0;
  creditUsage.requests += 1;
  creditUsage.matrixCredits += Math.max(rows, cols) * Math.min(rows, cols, 10);

  const metersPerUnit = units === "imperial" ? 1609.344 : 1;
  for (const row of sourcesToTargets) {
    for (const cell of row) {
      if (typeof cell?.distance === "number") {
        creditUsage.distanceCredits += Math.floor((cell.distance * metersPerUnit) / 500000); // 1 credit per full 500 km
      }
    }
  }
}
```

### 5. Find Optimal Matrix Step Size

This function chooses `apiRequestRows x apiRequestCols` for the `optimal` mode.

It simply sorts through (iterates over) valid step-size combinations, estimates total cost for the full matrix, and picks the cheapest one.

Cost formula used for each API call:

`cost = max(rows, cols) * min(rows, cols, 10)`

What it does:

- Tries candidate `apiRequestRows` values
- Derives the largest valid `apiRequestCols` so `rows * cols <= maxMatrixElements`
- Simulates all sub-matrix requests needed for that candidate
- Sums per-request costs using the formula above
- Keeps the lowest total-cost candidate (tie-breaker: larger step area)

```js
function getOptimalChunkCounts(sourcesCount, targetsCount, maxMatrixElements = 1000) {
  const s = Math.max(1, Math.floor(Number(sourcesCount)));
  const t = Math.max(1, Math.floor(Number(targetsCount)));
  const m = Math.max(1, Math.floor(Number(maxMatrixElements)));

  let best = {
    apiRequestRows: 1,
    apiRequestCols: Math.min(t, m),
    totalCost: Number.POSITIVE_INFINITY,
    stepArea: 0,
  };

  for (let apiRequestRows = 1; apiRequestRows <= Math.min(s, m); apiRequestRows += 1) {
    const apiRequestCols = Math.max(1, Math.min(t, Math.floor(m / apiRequestRows)));
    let totalCost = 0;

    for (let r = 0; r < s; r += apiRequestRows) {
      for (let c = 0; c < t; c += apiRequestCols) {
        const rs = Math.min(apiRequestRows, s - r);
        const cs = Math.min(apiRequestCols, t - c);
        totalCost += Math.max(rs, cs) * Math.min(Math.min(rs, cs), 10);
      }
    }

    const stepArea = apiRequestRows * apiRequestCols;
    if (totalCost < best.totalCost || (totalCost === best.totalCost && stepArea > best.stepArea)) {
      best = { apiRequestRows, apiRequestCols, totalCost, stepArea };
    }
  }

  return { apiRequestRows: best.apiRequestRows, apiRequestCols: best.apiRequestCols };
}
```

## API Endpoint Used

`https://api.geoapify.com/v1/routematrix`

## APIs and Libraries

| Type | Name | Link | API Endpoint Used |
|------|------|------|-------------------|
| API | Geoapify Route Matrix API | [Route Matrix API](https://www.geoapify.com/route-matrix-api/) | `https://api.geoapify.com/v1/routematrix` |
| Library | Browser Fetch API | [MDN Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API) | Not applicable |

## Useful Links

- Geoapify Route Matrix API: [https://www.geoapify.com/route-matrix-api/](https://www.geoapify.com/route-matrix-api/)
- Geoapify API docs: [https://apidocs.geoapify.com/](https://apidocs.geoapify.com/)
- Route Matrix docs: [https://apidocs.geoapify.com/docs/route-matrix/](https://apidocs.geoapify.com/docs/route-matrix/)
- Route Matrix playground: [https://apidocs.geoapify.com/playground/route-matrix/](https://apidocs.geoapify.com/playground/route-matrix/)
- Geoapify CodePen profile: [https://codepen.io/geoapify](https://codepen.io/geoapify)

## License

MIT
