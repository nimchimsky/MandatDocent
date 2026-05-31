# 15 — Importació de centres i dades obertes

## Font de centres

Font definida al prompt:

- dataset: Directori de centres docents;
- id: `kvmv-ahh4`;
- base URL: `https://analisi.transparenciacatalunya.cat`;
- accés via Socrata CSV/JSON.

## Objectiu de l’importador

L’importador ha de:

- descarregar dades;
- validar esquema;
- normalitzar camps;
- fer upsert per `source_id`;
- preservar codi original;
- classificar municipi, comarca, servei territorial, titularitat i etapes;
- no duplicar;
- fallar clarament si l’esquema canvia;
- registrar import.

## Modes

### Fixture local

Per desenvolupament:

```bash
pnpm db:seed
```

Ha d’usar `data/centres.fixture.json` o equivalent.

### Import real

```bash
pnpm import:centres
```

Variables:

```env
CENTRES_DATASET_ID=kvmv-ahh4
CENTRES_DATASET_BASE_URL=https://analisi.transparenciacatalunya.cat
```

## Validació d’esquema

L’script ha de comprovar camps mínims esperats, per exemple:

- id/codi centre;
- nom centre;
- municipi;
- comarca;
- servei territorial o camp derivable;
- titularitat;
- ensenyaments/etapes si disponible.

Si falten camps crítics:

- no importar;
- escriure error a `imports`;
- mostrar missatge admin.

## Normalització

### Titularitat

Mapeig a:

- `public`;
- `concertat`;
- `privat`;
- `unknown`.

### Etapes

Mapeig a:

- `primary`;
- `secondary`;
- `fp`;
- `special_regime`;
- `adult_education`;
- `other`.

### Territori

- servei territorial: taula `educational_services`;
- comarca: taula `comarques`;
- centre: FK a ambdues.

## Abast del procés

Si `PROCESS_SCOPE_SERVEI_TERRITORIAL_IDS` està buit:

- Catalunya sencera.

Si conté ids:

- dashboards i informes només compten centres dins scope;
- problemes/propostes fora scope poden quedar ocults o no elegibles segons decisió d’admin.

## Correccions manuals

Admin pot corregir:

- comarca;
- servei territorial;
- titularitat;
- etapes;
- actiu/inactiu;
- nota.

No s’ha de perdre el valor original importat. Es recomana guardar:

- `source_raw` en JSON opcional;
- `manual_correction_note`.

## Evitar errors freqüents

- No usar nom de centre com a clau única.
- No duplicar per canvis de nom.
- No barrejar codi administratiu i source id sense documentar.
- No assumir que tots els camps del dataset sempre existiran.
- No fer scraping; usar API oficial.

## Fixture recomanat

Incloure 8–12 centres reals o realistes amb varietat:

- primària;
- secundària;
- FP;
- diferents comarques;
- diferents serveis territorials;
- titularitat pública i no pública per provar filtres.

## Registre d’import

Cada execució guarda:

- inici;
- final;
- URL;
- status;
- files llegides;
- files insertades;
- files actualitzades;
- error si n’hi ha.
