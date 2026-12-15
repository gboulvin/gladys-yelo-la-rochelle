# Yélo La Rochelle

Bike stations of the Yélo network (La Rochelle, France): free bikes and free docks, read from the open data of the La Rochelle agglomeration. Cloud access, no account and no API key. Available in France only.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Yélo La Rochelle** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab. The only setting is the refresh interval (300 s by default, 60 s minimum). The **Test the Yélo open data** button checks that the feed answers.

## Usage

Run a discovery: every Yélo self-service bike station is offered as a device with two counters, **Bikes available** and **Free docks**. Add the stations you use to your dashboards. The history of both counters is kept.

## Scenes and dashboards

- **Triggers**: _Station empty_ (the last bike was taken) and _Station full_ (the last free dock was taken), with the variables `station`, `bikes` and `docks`. Pick a station to filter.
- **Action**: _Read a station's availability_ returns `bikes`, `docks` and `has_bikes` to the next actions of the scene.
- **Widget**: _Yélo network_ shows the bikes and free docks of the whole network, the empty and full stations, and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-yelo-la-rochelle/issues).
