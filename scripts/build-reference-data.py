#!/usr/bin/env python3
"""Converte os fixtures públicos da SWAPI em uma cópia estática para contingência.
Não consulta proxies, não inventa campos e não substitui a consulta à API no site.
"""
import json
import urllib.request
from pathlib import Path

COMMIT = 'db826e26650c7a050b4074ba651242ed2a0b2f1b'
BASE = f'https://raw.githubusercontent.com/phalt/swapi/{COMMIT}/'
OUT = Path(__file__).resolve().parents[1] / 'assets' / 'data'
URL = 'https://swapi.dev/api/'


def download(path):
    with urllib.request.urlopen(BASE + path, timeout=30) as response:
        return response.read()


def build():
    fixtures = {name: json.loads(download(f'resources/fixtures/{name}.json'))
                for name in ['people', 'planets', 'starships', 'vehicles', 'transport', 'species', 'films']}
    transport = {record['pk']: record['fields'] for record in fixtures['transport']}
    categories = {}
    for category in ['people', 'planets', 'starships', 'vehicles', 'species', 'films']:
        categories[category] = []
        for item in fixtures[category]:
            fields = {**transport.get(item['pk'], {})} if category in ['starships', 'vehicles'] else {}
            fields.update(item['fields'])
            # O modal só precisa do título dos filmes; textos de abertura não são redistribuídos.
            if category == 'films':
                fields.pop('opening_crawl', None)
            fields['url'] = f"{URL}{category}/{item['pk']}/"
            categories[category].append(fields)
    def link(category, pk):
        return f'{URL}{category}/{pk}/'
    def index(category):
        return {int(record['url'].strip('/').split('/')[-1]): record for record in categories[category]}
    people = index('people')
    planets = index('planets')
    for pk, person in people.items():
        person['homeworld'] = link('planets', person['homeworld']) if person.get('homeworld') else None
        person.update(films=[], species=[], starships=[], vehicles=[])
    for planet in planets.values():
        planet['residents'] = [person['url'] for person in people.values() if person['homeworld'] == planet['url']]
        planet['films'] = []
    for category in ['starships', 'vehicles']:
        for record in categories[category]:
            record['pilots'] = [link('people', pk) for pk in record['pilots']]
            record['films'] = []
            for pilot in record['pilots']:
                people[int(pilot.strip('/').split('/')[-1])][category].append(record['url'])
    for species in categories['species']:
        members = species['people']
        species['people'] = [link('people', pk) for pk in members]
        species['homeworld'] = link('planets', species['homeworld']) if species.get('homeworld') else None
        species['films'] = []
        for pk in members:
            people[pk]['species'].append(species['url'])
    for film in categories['films']:
        for field, category in [('characters', 'people'), ('planets', 'planets'), ('starships', 'starships'), ('vehicles', 'vehicles'), ('species', 'species')]:
            ids = film[field]
            film[field] = [link(category, pk) for pk in ids]
            by_id = index(category)
            for pk in ids:
                by_id[pk]['films'].append(film['url'])
    payload = {'source': 'https://github.com/phalt/swapi', 'sourceCommit': COMMIT,
               'preparedOn': '2026-12-02', 'description': 'Cópia estática dos fixtures originais da SWAPI; não representa consulta ao vivo.',
               'categories': categories}
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / 'reference.json').write_text(json.dumps(payload, ensure_ascii=False, separators=(',', ':')) + '\n')
    (OUT / 'SWAPI-LICENCE.txt').write_bytes(download('LICENCE'))
    for name, records in categories.items():
        print(name, len(records))


if __name__ == '__main__':
    build()
