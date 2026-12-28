"""Create normalized demo corpus vectors using NumPy, with explicit vocabulary."""
import json, pathlib, numpy as np
root=pathlib.Path(__file__).resolve().parents[1]
data=json.loads((root/'database/seed.json').read_text())['evidence']
vocab=sorted(set(k for e in data for k in e['keywords']))
matrix=np.array([[float(k in e['keywords']) for k in vocab] for e in data])
matrix/=np.maximum(np.linalg.norm(matrix,axis=1,keepdims=True),1e-9)
out={'vocabulary':vocab,'ids':[e['id'] for e in data],'vectors':matrix.tolist()}
(root/'public/vectors.js').write_text('export const corpusVectors='+json.dumps(out,separators=(',',':'))+';\n')
print('Indexed',len(data),'records into',matrix.shape[1],'dimensions')
