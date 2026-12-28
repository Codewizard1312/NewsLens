"""Synthetic educational baseline, not a production sentiment benchmark."""
import json, pathlib
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, accuracy_score
from sklearn.pipeline import make_pipeline
data={
"Positive":["good progress and successful growth","great achievement gives hope","excellent results benefit students","successful mission marks important milestone","improve services and increase benefit","positive outcome improves access","progress brings hope and growth","strong success and achievement","excellent improvement in research","great benefit and positive results"],
"Negative":["bad failure raises concern","crisis creates serious risk","poor results and decline","danger threat and harm","failed plan creates negative outcome","decline raises concern and conflict","bad outcome and serious failure","negative risk causes harm","poor performance raises danger","crisis threatens progress"],
"Neutral":["the meeting occurred on monday","the report was published yesterday","the committee released data","researchers collected readings","the statement describes a process","this article provides information","officials announced a date","the study lists several facts","the record contains figures","the team discussed a proposal"]}
train=[(t,k) for k,v in data.items() for t in v]
test=[("successful progress and positive results","Positive"),("excellent achievement brings growth","Positive"),("serious risk and poor results","Negative"),("crisis and failure cause harm","Negative"),("the committee published a report","Neutral"),("the study describes data","Neutral")]
pipe=make_pipeline(CountVectorizer(),LogisticRegression(max_iter=500,random_state=42))
pipe.fit([t for t,k in train],[k for t,k in train])
p=pipe.predict([t for t,k in test]);v,m=pipe.steps[0][1],pipe.steps[1][1]
result={"model":"CountVectorizer + logistic regression","trainCount":len(train),"testCount":len(test),"accuracy":accuracy_score([k for t,k in test],p),"report":classification_report([k for t,k in test],p,output_dict=True,zero_division=0),"classes":m.classes_.tolist(),"vocabulary":v.vocabulary_,"coef":m.coef_.tolist(),"intercept":m.intercept_.tolist(),"limitations":"Tiny synthetic English examples; no real-world validation, no political inference."}
root=pathlib.Path(__file__).resolve().parents[1]
(root/'public'/'model.js').write_text('export const model = '+json.dumps(result,separators=(',',':'))+';\n')
(root/'docs'/'sentiment-evaluation.json').write_text(json.dumps(result,indent=2))
print('Held-out synthetic accuracy',result['accuracy'],'test samples',len(test))
