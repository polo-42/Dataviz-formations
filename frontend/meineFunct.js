const zones = document.getElementsByClassName('canton');
const nombreFormations = document.getElementById('Nbr_formation');
const langues = document.getElementById('langue_C');
const domaines = document.getElementById('Domianes_F');



console.log('test');
function watashi(ident){
    nombreFormations.innerText = 'Nombre de formations: ' + "nombre total de formations dans le canton')";
    langues.innerText = 'Langue(s): ' + "les langues des formations";
    domaines.innerText = 'Domaines: ' + "Domaines des formations";
}

function watashi2(){
    nombreFormations.innerText = 'Nombre de formations: ';
    langues.innerText = 'Langue(s): ';
    domaines.innerText = 'Domaines: ';
}


function watashi3(){
for (let i = 0; i < zones.length; i++) {
    zones[i].addEventListener('mouseover', function(event) {
      nombreFormations.innerText = 'Nombre de formations: ' + "nombre total de formations dans le canton')";
      langues.innerText = 'Langue(s): ' + "langues des formations";
      domaines.innerText = 'Domaines: ' + "Domaines des formations";
    });
  }
}


