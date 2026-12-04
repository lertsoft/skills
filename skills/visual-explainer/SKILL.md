---
name: visual-explainer
description: Design and build explanatory visualizations from data, concepts, or source material. Use for editorial charts, interactive figures, model-driven what-if explorations, or illustrated guides where the reader needs to see a comparison, relationship, or mechanism.
---

# Visual Explainer

Start by finishing this sentence in your working notes. “By looking at the figure, the reader can tell ___ because ___ changes across ___.” Test the sentence against the source. If you can already fill it in with a number or a physical rule, you have the beginnings of both a drawing and a test.

This workflow takes its model-driven drawing and close visual inspection from [Ryan’s Anatomy](https://github.com/wheresryan22/anatomy/tree/1482e8469b0a9e0d8cc18ea2740a01423d29ae80). Choose the visual form for the reader’s question. An isometric cutaway earns its depth when spatial relationships explain the mechanism. A pair of dots on a common scale can carry a precise comparison.

## Choose the view

| What the reader wants to see | A productive starting point | A detail worth preserving |
| --- | --- | --- |
| Which group changed most? | Aligned before-and-after dots, sorted by change | Show both endpoints. A large gain can start from a small base. |
| Is the average typical? | A strip of individual observations for a small sample, or aligned distributions for larger samples | Preserve repeats, tails and sample size. Use the same domain across groups. |
| When did the pattern break? | A time series with an annotation at the break | Space dates by elapsed time and show gaps in observation. |
| Why does the output change? | A sequence of states or a controllable model | Give the reader one input to vary while the relevant comparison stays still. |
| How does an idea play out? | A specific scene with two plausible outcomes | Name the choice, show the consequence, and identify what the analogy leaves out. |

For a series such as one figure per chapter, outline the claim, visual encoding and caption for each entry before building the common frame. Read the entries in a different order. Each should still explain a particular idea. When two entries use the same mechanism, check what observable difference lets a reader tell them apart.

## Build the figure around its evidence

- For measured data, record the source, unit, population, time window and any transformation that changes interpretation. Keep missing observations distinct from zero. For a rate, keep the numerator and denominator together when filtering or aggregating.
- For a simulation, write the rule and assumptions first. Label invented observations and illustrative scenarios in the artifact. For qualitative ideas, use discrete states where the source supports only an ordering or a choice. A slider labeled “trust 73%” would require a defensible measure of trust.
- Use one underlying dataset or model for marks, annotations, summaries and accessible text. A changing selection can update the readout while the comparison scale stays fixed. If the scale must change, make the new range visible.
- Design the still frame first. Place the compared items close together, label the decisive feature beside the mark, and give contextual marks less visual weight. Use a second cue such as shape or line style wherever color carries meaning. Give a length encoding a meaningful baseline and a reader comparing panels a consistent scale.
- Make interaction answer a follow-up question. Brushing a time period can reveal a local distribution. Changing capacity can show exactly when a queue begins to grow. Offer keyboard access and an equivalent way to inspect values on touch. Respect reduced motion and keep a meaningful resting state.
- Match the deliverable to its use. A standalone HTML figure can travel with its data, styles and scripts. A publication figure needs legible labels at its final export size. In an existing application, use its visual language and rendering tools. Include a short caption that identifies both the takeaway and its scope.

## Inspect a working example

Open [assets/departure-delays.html](assets/departure-delays.html) locally for an offline, editable example. Two hypothetical routes have the same mean delay. Move the delay allowance from five to seven minutes and the route with more departures inside the limit switches. The observations stay fixed as the decision boundary moves. The text equivalent exposes every observation.

For a qualitative application, consider explaining why reserving schedule slack matters. Show two timelines with the same tasks and the same interruption. Give one schedule a free interval. Let the reader place the interruption, then highlight only tasks whose start time changes. State whether tasks can move or overlap. A useful check is that a delay entirely absorbed by the free interval leaves subsequent start times intact.

## Verify the result

Choose a case that could disprove the figure. For a threshold, test one value below it, one equal to it, and one above it. For a flow diagram, reconcile incoming and outgoing amounts wherever the model conserves quantity. For a conceptual sequence, trace a counterexample and narrow the caption if the original claim fails.

Inspect the rendered output at the intended reading size and on a narrow screen when applicable. Check long labels, clipped extremes, touch controls, keyboard focus, and whether a reader can recover the takeaway without hover or motion. For exports, reopen the exported file. Report the material assumptions and checks actually performed.
