"""Create the submission copy from the canonical notebook without exporting image-level results."""
from pathlib import Path
import nbformat as nb

root = Path(__file__).resolve().parents[1]
book = nb.read(root / 'notebook/train_and_export_onnx.ipynb', 4)
cells = {c.id: c for c in book.cells}
for cell in book.cells:
    if cell.cell_type == 'code':
        cell.outputs = []
        cell.execution_count = None

cells['paw-00'].source = """# PawStudio | Can a local model help shortlist photographs?
Run all cells with the authorized [Pawpularity data](https://www.kaggle.com/competitions/petfinder-pawpularity-score/data) attached to a fresh Kaggle notebook. Enable internet for missing dependencies and the pinned, hash-checked ImageNet weights. One GPU is sufficient. Use Python, PyTorch, timm and ONNX Runtime. No live PetFinder service is queried.

The app uses a local INT8 export. This version shares the training, selection and export logic and reports aggregate errors and a four-photo ranking experiment. It never renders training photographs or saves ID-level predictions. Scores represent historical profile attention and cannot predict adoption. All examples in the app are separate from the competition input."""
def omit(cid, start, end):
    s=cells[cid].source
    cells[cid].source=s[:s.index(start)]+s[s.index(end,s.index(start)):]

omit('paw-08','pd.DataFrame({\n    "Id"', 'rows = [')
omit('paw-13','worst = ', 'subgroups = []')
omit('paw-13','fig, axes = ', 'checks = {')
cells['paw-12'].source="""## 5 · Model contract and failure modes
Inspect the error in each photographic subgroup and report deployment size and drift. Small positive counts make some attributes difficult to evaluate. The app never automates the focus or action verdict. The separate cat/dog signal only prompts for confirmation. See the repository for its COCO threshold test."""
book.cells.extend([
    nb.v4.new_markdown_cell("""## 6 · Does the top pick help?
The product often shows four photos. Randomly partition the untouched holdout into disjoint groups of four after model selection, without using the labels. Compare each model's first pick with the **expected** score of uniformly drawing from that group. Count a tied maximum as a hit and report the random hit probability under the same rule. A paired percentile bootstrap resamples whole groups 2,000 times. The interval describes variation between groups for this partition, not uncertainty from retraining or generalization to another audience.

This post-hoc test uses different listings. It cannot measure which photo of the same animal a person would prefer, additional adoptions or actual donations.""",id='ranking-question'),
    nb.v4.new_code_cell("""rng = np.random.default_rng(SEED)
n_groups = len(hold) // 4
idx = rng.permutation(len(hold))[:n_groups*4].reshape(-1, 4)
labels = y[hold][idx]
random_mean = labels.mean(axis=1)
maxima = labels.max(axis=1)
draws = rng.integers(n_groups, size=(2000, n_groups))
ranking = []
for model_name in ['LightGBM', 'ONNX INT8']:
    estimates = np.round(test[model_name][idx], 1)
    winner = np.argmax(estimates, axis=1)
    picked = labels[np.arange(n_groups), winner]
    gain = picked - random_mean
    ci = np.percentile(gain[draws].mean(axis=1), [2.5, 97.5])
    ranking.append(dict(model=model_name, mean_picked=picked.mean(),
        gain=gain.mean(), low=ci[0], high=ci[1], hit_rate=(picked == maxima).mean()))
print(f'{n_groups} disjoint groups, {len(hold) % 4} leftover rows excluded')
print(f'Random mean {random_mean.mean():.3f}, random hit rate {(labels == maxima[:, None]).mean():.2%}')
display(pd.DataFrame(ranking).round(4))
pd.DataFrame(ranking).to_csv(OUT/'ranking.csv', index=False)

residual = test['ONNX INT8'] - y[hold]
ranges = pd.cut(y[hold], [0,20,40,60,80,100])
summary = pd.DataFrame({'truth':y[hold], 'prediction':test['ONNX INT8'], 'error':residual}).groupby(
    ranges, observed=True).agg(n=('truth','size'), actual=('truth','mean'),
    estimate=('prediction','mean'), bias=('error','mean'))
display(summary.round(2))
summary.to_csv(OUT/'score_bands.csv')
fig, ax = plt.subplots(figsize=(7,4))
ax.plot([0,100],[0,100],color='#64748b',ls='--',label='Exact match')
ax.plot(summary.actual,summary.estimate,'o-',color='#115e59',lw=2,label='Group mean')
ax.set(xlabel='Mean historical score in each band',ylabel='Mean prediction',
       xlim=(0,100),ylim=(0,100),title='Holdout estimates by observed score band')
ax.legend()
fig.tight_layout()
plt.show()
plt.close(fig)""",id='ranking-audit'),
    nb.v4.new_markdown_cell("""The local run shows a narrower predicted range, especially in the highest observed band. Grouping by the observed score illustrates regression toward the mean, not calibration conditional on a prediction. We keep every candidate available for human review. A prospective test should compare blinded picks within a pet and track volunteer time before any claim of adoption benefit.""",id='ranking-limits')])
nb.validate(book)
nb.write(book, root / 'submission/PawStudio-Kaggle.ipynb')
