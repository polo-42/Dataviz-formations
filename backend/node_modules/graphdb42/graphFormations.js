const formations = require('./data/formations.json');
const rdf = require('rdflib');

const FCH = new rdf.Namespace('http://unige.ch/ntic/formationch#');
const RDF = new rdf.Namespace('http://www.w3.org/1999/02/22-rdf-syntax-ns#')
const RDFS = new rdf.Namespace('http://www.w3.org/2000/01/rdf-schema#');

const props = {
    label: RDFS('label'),
    providedIn: FCH('providedIn'),
    ofDegree: FCH('ofDegree'),
    givenBy: FCH('givenBy'),
    link: FCH('link'),
    isLocated: FCH('isLocated'),
    inTheField: FCH('inTheField'),
    duration: FCH('duration'),
}

const domains = {
    'Sciences des données': FCH('Sciencesdesdonnees'),
    'Sciences informatiques': FCH('Sciencesinformatiques'),
    "Systèmes d'information" : FCH("Systemesd'information"),
    "Intelligence artificielle": FCH("Intelligenceartificielle"),
    "Informatique pour la médecine": FCH("Informatiquepourlamedecine"),
    "Bioinformatique": FCH("Bioinformatique"),
    "Informatique pour la linguistique": FCH("Informatiquepourlalinguistique"),
    "Ingéniérie informatique": FCH("Ingenierieinformatique"),
    "Informatique pour les sciences humaines": FCH("Informatiquepourlesscienceshumaines"),
    "Robotique": FCH("Robotique"),
    "Sécurité numérique": FCH("Securitenumerique"),
    "Mathématiques": FCH("Mathematiques"),
};

const store = rdf.graph();
    
const FCHformation = (title, institution) => FCH(`${title.replace(/\s/g,'')}_${institution.replace(/\s/g,'')}`);
const FCHinstitution = (institution) => FCH(institution.replace(/\s/g,''));

Object.keys(domains).forEach(dom => {
    store.add(domains[dom],props.label,dom);
});

formations.forEach(data => {
    const formation = FCHformation(data.title, data.location.institution);
    const institution = FCHinstitution(data.location.institution);

    store.add(formation,props.label,data.title);
    store.add(formation,props.providedIn,data.language);
    store.add(formation,props.ofDegree,data.degree);
    store.add(formation,props.link,data.link);
    store.add(formation,props.givenBy,institution);
    store.add(formation,props.isLocated,data.location.city);
    if (data.duration)
        store.add(formation,props.duration,data.duration);

    store.add(institution,props.label,data.location.institution);

    data.domains.forEach(dom =>{
        store.add(formation,props.inTheField,domains[dom]);
    });
});


const getDomains = () => {
    const result = Object();
    const statements = store.match(null,props.inTheField,null);
    statements.forEach(statement => {
        const dom = statement.object;
        if (dom in result){
            result[dom].count += 1;
        }
        else{
            const newd = formatDomain(store, dom);
            result[dom] = newd;
            result[dom].count = 1;
        }
    });
    return Object.keys(result).map(key => result[key]);
}

const formatDomain = (db, dom) => {
    const result = Object();
    result.id = dom;
    const statements = db.match(dom, null, null);
    statements.forEach(statement => {
        switch (statement.predicate) {
            case props.label:
                result.name = statement.object.value;
                break;
        }
    });
    return result;
}

const getFormations = (domain) => {
    const result = [];
    const statements = store.match(null, props.inTheField, domain);
    statements.forEach(statement => {
        const formation = statement.subject;
        result.push(formation);
    });
    return result.map(r => formatFormation(store, r));
}

const formatFormation = (db, form) => {
    const result = Object();
    result.id = form.value;
    const statements = db.match(form, null, null);
    statements.forEach(statement => {
        switch (statement.predicate) {
            case props.link:
                result.link = statement.object.value;
                break;
            case props.ofDegree:
                result.degree = statement.object.value;
                break;
            case props.providedIn:
                result.lang = statement.object.value;
                break;
            case props.label:
                result.title = statement.object.value;
                break;
            case props.duration:
                result.duration = statement.object.value;
                break;
            case props.isLocated:
                result.location = statement.object.value;
                break;
        }
    });
    return result;
}

module.exports = {
   getDomains: getDomains,
   getFormations: getFormations,
}