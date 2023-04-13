import re, json
from bs4 import BeautifulSoup

with open("./scrap/formations.html","r") as filer:
    formations = BeautifulSoup(filer.read(), 'html.parser')

# le scrapping de la page web
def getformations(formations, c='result'):
    formations_=[]
    formations = formations.find_all('div', class_=c)
    for _, formation in enumerate(formations) : 
        title = formation.find('a',class_='ajaxUpadteHrefIdx')
        link = 'orientation.ch'+title['href']
        degree = formation.find('span', class_='disc')
        (degree, he) = degree.text.split(' ')
        institution = formation.find('span', class_='ref')
        location = formation.find('dd')
        lang = location.find_next('dd')
        location = location.text.replace('\n','')
        formations_.append({
            "title": title.text,
            "degree":  degree,
            "type": he,
            "location": {
                "institution": institution.text,
                "city": location,
            },
            "domains": getlabel(title.text) if len(getlabel(title.text)) >= 1 else ["Autre"],
            "language": lang.text.replace('\n',''),
            "link": link
        })
    return formations_

# la labélisation utilisant les noms de formation     
def getlabel(name):
    labels = {
        'Intelligence artificielle': r"(?i)\b(?:.*artificiel(?:s|les)?|.*artificial|.*künstliche?s?|.*intelligence(?:s)?|.*intelligent|intelligenz|.*synthétique(?:s)?|.*synthetic|.*synthetische|.*synthétisé(?:es)?|.*synthesized|.*synthetisiert)\b",
        'Sciences informatiques': r"(?i)\b(?:.*sciences?|.*science|.*wissenschaft(?:en)?|.*connaissances?(?:s)?|.*connaissance(?:s)?|.*knowledges?(?:s)?|.*knowledge|.*know-hows?(?:s)?|.*know-how)\b",
        'Systèmes d\'information':  r"(?i)\b(?:.*informations?|.*information|.*informationen|.*renseignements?|.*informationssysteme|.*informationssystemen|.*information systems|.*syst[eè]me(?:s)? d'information)\b",
        'Bioinformatique': r"(?i)\b(?:.*bioinformatique(?:s)?|.*bioinformatics?|.*bioinformatiks?)\b",
        'Sciences des données': r"(?i)\b(?:.*donn[eé]es?|.*data|.*datas?(?:s)?|.*daten)\b",
        'Sécurité numérique': r"(?i)\b(?:.*s[eé]curité|.*security|.*sicherheit)\b",
        'Informatique pour les sciences humaines': r"(?i)\b(?:.*humain(?:e)?s?|.*human(?:s)?|.*menschlich[en]?|.*sciences? humaines?(?:s)?|.*humanit[eé]s?|.*humanities|.*geisteswissenschaften)\b",
        'Mathématiques': r"(?i)\b(?:.*math[eé]matique(?:s)?|.*mathematics|.*mathematik)\b",
        'Informatique pour la médecine': r"(?i)\b(?:.*m[eé]decine(?:s)?|.*medicine(?:s)?|.*medizin(?:s)?|.*neuroscience|.*neurosciences|.*neuroinformatique(?:s)?|.*neuroinformatics?|.*neuroinformatiks?|.*informatique(?:s)? pour la médecine)\b",
        'Informatique pour la linguistique': r"(?i)\b(?:.*linguistique?s?|.*linguistics?|.*linguistik|.*sprachwissenschaft(?:en)?|.*informatique(s)? pour la linguistique)\b",
        'Ingéniérie informatique': r"(?i)\b(?:.*(?:ing[eé]nieur[e]?s?|engineer(?:s)?|ingenieur(?:e)?s?|technicien(?:s)?|technicienne(?:s)?|ing[eé]ni[eè]rie|engineering|ingenieurwesen).*\b)",
    }


    return [n for n, r in labels.items() if re.search(r, name)]

f = {'data': getformations(formations)}
with open('formations.json','w') as filew : 
    filew.write(json.dumps(f,indent=4,ensure_ascii=False))
