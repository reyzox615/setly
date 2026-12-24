const PHOTOS = {
'Développé couché':'Barbell_Bench_Press_-_Medium_Grip','Développé incliné haltères':'Incline_Dumbbell_Press','Écarté à la poulie':'Cable_Crossover',
'Rowing haltère un bras':'One-Arm_Dumbbell_Row','Tirage vertical':'Full_Range-Of-Motion_Lat_Pulldown','Rowing assis':'Seated_Cable_Rows','Pull-over haltère':'Straight-Arm_Dumbbell_Pullover',
'Développé militaire':'Barbell_Shoulder_Press','Élévations latérales':'Side_Lateral_Raise','Curl barre':'Barbell_Curl','Curl marteau':'Hammer_Curls',
'Extension poulie':'Triceps_Pushdown','Dips':'Dips_-_Triceps_Version','Crunch à la machine':'Ab_Crunch_Machine','Reverse crunch':'Reverse_Crunch','Gainage':'Plank','Bicycle crunch':'Air_Bike',
'Squat':'Barbell_Squat','Presse à cuisses':'Leg_Press','Soulevé de terre roumain':'Romanian_Deadlift','Leg curl':'Lying_Leg_Curls','Hip thrust':'Barbell_Hip_Thrust','Fentes':'Dumbbell_Lunges','Mollets debout':'Standing_Calf_Raises'
};
// deux images : position de départ et d’arrivée
const photo = name => PHOTOS[name] && !NOPHOTO.has(name) ? `<div style="display:flex;gap:6px;margin:8px 0">${[0,1].map(i => `<img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${PHOTOS[name]}/${i}.jpg" alt="" loading="lazy" onerror="this.remove()" style="width:50%;min-width:0;border-radius:12px">`).join('')}</div>` : '';
