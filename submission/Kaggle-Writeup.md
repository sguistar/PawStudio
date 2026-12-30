# PawStudio | A cover for your pet, a poster for a rescue

[Live demo](https://sguistar.github.io/PawStudio/?lang=en) · [Source](https://github.com/sguistar/PawStudio) · [Kaggle notebook](https://www.kaggle.com/code/stellacafe/pawstudio-local-photo-ranking-and-onnx-export) · [Economics](https://github.com/sguistar/PawStudio/blob/main/notebook/unit_economics_sim.ipynb) · [YouTube](https://youtu.be/mOdfFNZe56c) · [Kaggle fee scenarios](https://www.kaggle.com/code/stellacafe/pawstudio-rescue-allocation-and-payment-fees)

A dog carrying a flower can make someone stop scrolling. For an owner, that photograph might belong on a magazine cover. For a volunteer, it might be the picture that gets a foster dog noticed. PawStudio uses the same local photo workflow for both. Owners can try a digital keepsake bundle with a transparent rescue allocation. Rescuers get the poster maker free.

**Every checkout, transfer, beneficiary and certificate in the demo is simulated. No money changes hands.**

## Try it in a minute

In **Pet Owner**, select the four samples or drop in up to ten photos. Compare the top two, choose a favorite and open **Make a keepsake**. Add a name and personality, move the crop and try different colors. The studio previews a magazine cover, a collector card and a holiday greeting. The playful card stats come from the selected personality.

With at least three eligible, still-locked photos, choose one photo or the whole eligible batch. Pick a cause, review the split and confirm the simulation. A batch shares one allocation and reference. Open each unlocked photo to edit and download it separately. Later additions stay locked. Download the current high-resolution PNG or the full ZIP. The bundle includes three 1600 × 2000 designs, three social crops, a two-page memory PDF and a shareable certificate marked as a simulation. You can edit the same photo and export it again within the session.

In **Shelter Mode**, try two example profiles or create separate profiles for individual animals. Each example uses three crops of one stock photo to demonstrate grouping. Volunteers can replace the suggested cover, add public adoption information and export one poster or a batch ZIP without checkout. The sample profiles are fictional.

## How a photo becomes a recommendation

We used 9,912 labeled photographs from the [Pawpularity Contest](https://www.kaggle.com/competitions/petfinder-pawpularity-score/data). We reserved 1,983 photos for final evaluation and used five stratified folds on the other 7,929. The split uses score bins and seed 2027. Twelve human annotations supervise training. At prediction time, only pixels enter the model.

A frozen ImageNet MobileNetV3-Small supplies a shared representation to two learned heads for historical attention and photographic attributes. The original classifier provides a separate cat/dog signal. We selected two training epochs by pooled out-of-fold RMSE and refit on the development set. Separate calibration and comparison samples from that set guided the choice between static and dynamic quantization. Dynamic INT8 on dense layers kept scores much closer to FP32. Convolutions remain floating point.

| Independent holdout, local run | RMSE ↓ | MAE ↓ | Spearman ↑ |
| --- | ---: | ---: | ---: |
| Training mean | 20.645 | 15.389 | Undefined |
| LightGBM on image statistics | 20.697 | 15.440 | 0.028 |
| PyTorch FP32 | 19.309 | 14.270 | 0.315 |
| Deployed ONNX | 19.310 | 14.271 | 0.315 |

The 7.34 MB model reduced RMSE by 6.47% versus the mean. The public aggregate-only notebook completed on Kaggle T4 in 329.6 seconds. The site uses the measured local export. The training notebook checks all three FP32 outputs against ONNX and reports quantization error.

## Does the model actually help shortlist?

As a post-hoc check, we randomly partitioned 1,980 holdout photos into 495 disjoint sets of four, leaving three unused. The deployed model picked a highest-label image in **41.4%** of groups. LightGBM reached 28.1% and a uniform random pick would average 25.4%, accounting for ties. Compared with the within-group mean, the chosen photo gained 8.50 historical points on average (95% bootstrap interval 6.78–10.35, resampling groups). We did not retune the model. The submission notebook reproduces this test and shows the largest bias in the highest score band without exposing individual photos.

## Where the model should defer to people

When predictions differed by less than five displayed points, the higher estimate agreed with the higher historical label in just 53.2% of non-tied holdout pairs. Photos recur across pairs. These are comparisons across listings, so they cannot establish same-pet selection accuracy. Close scores trigger a comparison prompt. The ten largest absolute errors were underestimates. Users can override the ranking. The score cannot predict adoption.

An auxiliary test used 2,476 images from a [COCO validation shard](https://huggingface.co/datasets/detection-datasets/coco), half for threshold selection and half for testing. At the selected threshold, 29 of 91 cat/dog photos required confirmation and 160 of 1,147 other scenes passed. A review button opens the first uncertain photo and advances after each confirmation. Focus and action predictions were unreliable, so the app asks people to inspect them directly. A local contrast map guides cropping independently of the score. It cannot detect faces.

## Who would pay and where funds would go

An owner might pay for a printable portrait and a set of matching digital cards. One simulated US$5.99 order earmarks $4.19 for the selected project, $1.20 for PetFinder.my and $0.60 for processing and operations. A family can choose a US$8.99 batch for three to ten eligible photos. It allocates $6.29, $1.80 and $0.90 once. Independent Malaysian prices are RM19.90 and RM29.90. The checkout shows the fee estimate within the reserve. Each order has one reference even after multiple exports.

A live pilot would need a verified collecting organization, a payment provider, approved beneficiaries and a settlement ledger. The collector would reconcile confirmed orders, refunds and fees, then remit the promised shares monthly and report actual transfers. Only provider-confirmed payments would enter this ledger, keyed by a unique payment ID, with reversals for refunds. No partner commitment or willingness to pay has been established.

## A monthly scenario for 1,000 active users

At 2%, 5% and 10% conversion with one single order per buyer, monthly rescue allocations would be US$83.80, US$209.50 and US$419.00. At 5%, gross receipts would be US$299.50, with $60 earmarked for PetFinder.my. We assume free static hosting within plan limits, zero server inference cost and no database. The 15.24 MB archive includes the model and compressed runtime. A thousand full first loads would require roughly 17 GB before transport overhead, with subsequent loads served from browser cache where available.

[Stripe US domestic cards](https://stripe.com/pricing?locale=en-US) at 2.9% plus $0.30 would consume $0.47 per single and $0.56 per batch. That leaves $0.13 and $0.34 respectively. [Malaysian FPX](https://stripe.com/en-my/pricing/local-payment-methods) at 3% plus RM1 would leave RM0.39 and RM1.09. The earlier US$2.99 and RM12.90 singles fell short by $0.09 and RM0.10. Even a $3.99 single would be two cents short.

Fifty US singles would leave $6.50 after fees. With $5 in monthly fixed costs, 39 singles would break even on those costs. Twenty would leave a $2.40 deficit. These figures exclude tax, returns, disputes, training, labor, compliance and acquisition. The higher price could depress demand. A pilot must measure how often buyers have three usable photos and whether a batch replaces multiple orders. Pause if costs would consume promised shares.

## What would count as evidence?

In a proposed pilot, offer consenting owners the posted prices after a free preview. Record the number eligible, the offer shown, confirmed purchases and refunds separately. Test single-only versus optional batch offers. No current checkout measures real demand. For shelters, randomly alternate the volunteer’s usual process and PawStudio across comparable profiles. Time each from photo selection to usable poster, include corrections and report medians and failed exports. Before showing scores, ask a second volunteer to select a cover for the same pet blind. Compare agreement against random choice and record overrides. No volunteer time savings have been measured.

## Privacy and abuse

The model runs in a worker using WebGPU with WASM fallback. Only static resources are cached. Once offline-ready, the packaged app processed new files, rendered keepsakes and exported posters after an offline refresh in Edge. Photos, edits and mock orders stay in memory. Canvas re-encodes the output. Users must still inspect visible details and public contact text.

A tab-local limit allows three simulated checkouts per 30 seconds. Reloading can reset it. No public donation counter or fulfillment service trusts these events. Real deployment would require server-side payment verification, duplicate prevention, abuse controls and audited reconciliation. Testing covered Windows Edge including a narrow viewport. Physical phones and Safari remain untested.
