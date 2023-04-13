const express = require("express");
const cors = require('cors');
const graphdb = require("graphdb42");

const app = express();
const port = 3000;

const domains = graphdb.getDomains();
var counter = 1;
domains.forEach(domain => {
    domain.identifier = domain.id;
    domain.id = counter;
    counter += 1;
});

const getDomain = {};
domains.forEach(domain => {
    getDomain[domain.id] = domain;
});

domains.getJson = (id = null) => {
  if (id === null){
    return JSON.stringify(
      domains.map((domain) => {
        const deepcopy = JSON.parse(JSON.stringify(domain));
        delete deepcopy.identifier;
        return deepcopy;
      }));
  }
  else{
    const deepcopy = JSON.parse(JSON.stringify(getDomain[id]));
    delete deepcopy.identifier;
    return JSON.stringify(deepcopy);
  }
}

app.use(cors());

app.get("/domains", (_, res) => {
    res.send(domains.getJson());
});

app.get("/domains/:idDomain", (req, res) => {
    res.send(domains.getJson(req.params.idDomain));
});

app.get("/domains/:idDomain/formations", (req, res) => {
    const formations = graphdb.getFormations(getDomain[req.params.idDomain].identifier);
    formations.forEach(formation => delete formation.id);
    res.send(JSON.stringify(formations));
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}!`);
});