// Définitions des fonctions et variables utilitaires

const displayLegend = (elements) => {
    var legend = d3.select("#legend")
      .attr("class","card")
      .style("left", `${width-220}px`)
      .style("top", `80px`)
      .append("div")
      .attr("id","legend-body")
      .attr("class","card-body");
    
    elements.forEach(element => {
        legend.append("i")
            .attr("class","fa-solid fa-circle")
            .style("color",element.color);
        legend.append("span")
            .text(` ${element.name}`);
        legend.append("br");
    });
}

let width = window.innerWidth, height = window.innerHeight - 50;
const posX = width / 2
const posY = height / 2

var Tooltip = d3.select("#dataviz")
      .append("div")
      .style("opacity", 0)
      .attr("class", "card tooltip")
      .style("padding", "10px")
      .style("position", "absolute");
    
var mouseover = function(d) {
  Tooltip
    .style("opacity", 1)
}
var mousemove = function(d) {
  Tooltip
    .html("Some text")
    .style("left", (d3.mouse(this)[0]+40) + "px")
    .style("top", (d3.mouse(this)[1]) + "px")
}
var mouseleave = function(d) {
  Tooltip
    .style("opacity", 0)
}

var svg = d3.select("#circles")
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", `0 0 ${width} ${height}`);

const createCircles = (data, calculRadius, calculColor, onClick, formatName) => {
    var nodes = svg
      .selectAll("g")
      .data(data)
      .enter()
      .append("g");
    
    
    var circles = nodes
      .append("circle")
        .attr("class","node")
        .attr("r",(d) => calculRadius(d))
        .attr("cx", posX)
        .attr("cy", posY)
        .style("fill", (d) => calculColor(d))
        .style("fill-opacity", 0.8)
        .attr("stroke", "black")
        .style("stroke-width", 1)
        .on("mouseover", mouseover)
        .on("mousemove", mousemove)
        .on("mouseleave", mouseleave)
        .on("click", d => onClick(d));

    
    var labels = nodes
        .append("text")
          .attr("dx", posX)
          .attr("dy", posY)
          .style("font-family","monospace")
          .text(d => formatName(d))
          .on("mouseover", mouseover)
          .on("mousemove", mousemove)
          .on("mouseleave", mouseleave)
          .on("click", d => onClick(d));
    
    
    // Features of the forces applied to the nodes:
    var simulation = d3.forceSimulation()
        .force("center", d3.forceCenter().x(posX).y(posY)) // Attraction to the center of the svg area
        .force("charge", d3.forceManyBody().strength(.1)) // Nodes are attracted one each other of value is > 0
        .force("collide", d3.forceCollide().strength(.2).radius(function(d){ return (calculRadius(d)+20) }).iterations(1)) // Force that avoids circle overlapping

    // Apply these forces to the nodes and update their positions.
    // Once the force algorithm is happy with positions ('alpha' value is low enough), simulations will stop.
    simulation
        .nodes(data)
        .on("tick", function(d){
          circles
              .attr("cx", d => d.x)
              .attr("cy", d => d.y);

          labels
              .attr("dx", d => d.x - formatName(d).length*4.45)
              .attr("dy", d => d.y + 5);
        });

}

// Définitions des fonctions englobantes
const loadDomains = async (theme) => {
    d3.selectAll("g").remove();
    d3.select("#legend-body").remove();

    var data = []
    var domains = await fetch('http://localhost:3000/domains').then(res => res.json());
    domains.forEach(domain => {
      data.push(domain);
    });

    d3.select("#circles")
    .attr("hidden",null);
    d3.select("#map")
      .attr("hidden",true)

    d3.select("body")
      .style("background-color", theme.backgroundColor);
    d3.select("nav")
      .style("background-color", theme.navColor);
    d3.select(".navbar-brand")
      .style("color", theme.navTextColor);

    const legend = [{
        name: "Domains",
        color: theme.colorDomains
    }]
    
    displayLegend(legend);

    mousemove = function(d) {
      Tooltip
        .html('<div class="card-title font-weight-bold">' + d.name + '</div>' + '<p class="card-text">' + d.count + " formations</p>")
        .style("left", (d3.mouse(this)[0]+40) + "px")
        .style("top", (d3.mouse(this)[1]) + "px");
    };    
    
    createCircles(
      data,
      (d) => d.count*4+10,
      (_) => theme.colorDomains,
      (d) => loadFormationsByDomain(d.id, theme),
      (d) => d.name.substr(0, Math.min(d.count,d.name.length))
    );
};

const loadCantons = async (theme) => {
  d3.selectAll("g").remove();
  d3.select("#legend-body").remove();

  var data = []
  var cantons = await fetch('http://localhost:3000/cantons').then(res => res.json());
  cantons.forEach(canton => {
    data.push(canton);
  });

  d3.select("#circles")
    .attr("hidden",true);
  d3.select("#map")
    .attr("hidden",null)
    .attr("transform", `scale(0.8) translate(0 -80)`);

  d3.select("body")
    .style("background-color", theme.backgroundColor);
  d3.select("nav")
    .style("background-color", theme.navColor);
  d3.select(".navbar-brand")
    .style("color", theme.navTextColor);
  
  const legend = [{
        name: "Cantons avec des formations renseignées",
        color: theme.colorCantons
    },{
        name: "Cantons sans formations renseignées",
        color: theme.colorCantonsEmpty
    }]
    
    displayLegend(legend);

    cantonPath = d3.selectAll("path")
      .attr("fill",theme.colorCantonsEmpty)
      .attr("stroke","black")

    cantonPath.append("text")
      .style("font-family","monospace");  

    data.forEach(canton => {
      d3.select(`#${canton.name}`)
        .attr("fill",theme.colorCantons)
        .on("click", () => loadFormationsByCanton(canton.id,theme))
        .on("mouseover", () => {
          d3.select('#legend-cantons')
            .attr("hidden",null)
            .html('<div class="card-title font-weight-bold">' + document.getElementById(`${canton.name}`).getAttribute("title") + '</div>' + '<p class="card-text">' + canton.count + " formations</p>");
        })
        .on("mouseleave", () => {
          d3.select('#legend-cantons')
            .attr("hidden",true);
        });
    });
}

const loadFormations = async (formations, theme) => {
  d3.selectAll("g").remove();
  d3.select("#legend-body").remove();

  const legend = [{
    name: "Master",
    color: theme.colorMasters
  },{
    name: "Bachelor",
    color: theme.colorBachelors
  }];

  displayLegend(legend);

  let radius = 60
  if(formations.length >= 8){
    radius = 45;
  }
  if(formations.length >= 15){
    radius = 30;
  }

  mousemove = function(d) {
    const duration = d.creditsECTS;
    if (duration === undefined)
      duration = 'Inconnu';
    Tooltip
      .html(`
          <div class="card-title font-weight-bold">${d.title}</div>
          <p class="card-text">
            Degré : ${d.degree}<br>
            Langue d'enseignement : ${d.lang}<br>
            Lieu de formation : ${d.canton}<br>
            Nombre de crédits ECTS (approx.): ${duration}<br>
            <small>cliquez sur la formation pour en savoir plus</small>
          </p>
      `)
      .style("left", (d3.mouse(this)[0]+40) + "px")
      .style("top", (d3.mouse(this)[1]) + "px")
  }

  var colors = {
    "Master": theme.colorMasters,
    "Bachelor": theme.colorBachelors
  }

  createCircles(
    formations,
    (_) => radius,
    (d) => colors[d.degree],
    (d) => window.open(`http://${d.link}`, "_blank"),
    (d) => d.title.substr(0, Math.min(d.title.length,radius/5))
  );
}

const loadFormationsByDomain = async (idDomain, theme) => {
  var data = []
  var formations = await fetch(`http://localhost:3000/domains/${idDomain}/formations`).then(res => res.json());
  formations.forEach(domain => {
    data.push(domain);
  });

  loadFormations(data, theme);
}

const loadFormationsByCanton = async (idCanton, theme) => {
  var data = []
  var formations = await fetch(`http://localhost:3000/cantons/${idCanton}/formations`).then(res => res.json());
  formations.forEach(domain => {
    data.push(domain);
  });

  d3.select("#map").attr("hidden",true);
  d3.select("#circles").attr("hidden",null);
  loadFormations(data, theme);
}

const themes = {
  default:{
    colorDomains: "#b3ecff",
    colorBachelors: "#E9F1FA",
    colorMasters: "#b3ecff",
    backgroundColor: "#FFFFFF",
    navColor: "#b3ecff",
    navTextColor: "black",
    colorCantons: "#b3ecff",
    colorCantonsEmpty: "#E9F1FA",
    colorBtn: "#FFFFFF"
  },
  blue: {
    colorDomains: "#bbe6f9",
    colorBachelors: "#5DA7DB",
    colorMasters: "#5837D0",
    backgroundColor: "white",
    navColor: "#e5f7ff",
    navTextColor: "black",
    colorCantons: "#bbe6f9",
    colorCantonsEmpty: "#D9D9D9",
    colorBtn: "#5DA7DB"
  },
  mauve: {
    colorDomains: "#D39CBD",
    colorBachelors: "#995E7C",
    colorMasters: "#683142",
    backgroundColor: "white",
    navColor: "#D39CBD",
    navTextColor: "black",
    colorCantons: "#D39CBD",
    colorCantonsEmpty: "#D9D9D9",
    colorBtn: "#995E7C"
  }
}

const nameThemes = ['blue', 'mauve'];

const changeVisualization = (isCirclePacking = true) => {
  const theme = themes.default;
  if (isCirclePacking){
    d3.select("#changeViz")
      .style("background-color",theme.colorBtn)
      .on("click",() => changeVisualization(false));

    return loadCantons(theme);
  }
  else{
    d3.select("#changeViz")
      .style("background-color",theme.colorBtn)
      .on("click",() => changeVisualization(true));
  }

  return loadDomains(theme);
}

changeVisualization(false);