import type { Place } from "./layout.ts";
import { TOPICS } from "./topics.ts";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export const placeName = (place: Place) => (place.niche === undefined ? place.topic : `${place.topic} › ${place.niche}`);

export const placeTopic = (name: string, topic: string, niche?: string) => {
    const use = TOPICS[topic];
    if (!use) throw new Error(`${name}: topic "${topic}" is not declared in topics.ts`);
    if (niche !== undefined && !use.niches?.includes(niche)) {
        throw new Error(`${name}: niche "${niche}" is not declared for topic "${topic}"`);
    }
    return use;
};

const checkProof = (name: string, place: Partial<Place>) => {
    if (place.evidence !== undefined && !/^https?:\/\//.test(place.evidence)) {
        throw new Error(`${name}: evidence "${place.evidence}" is not a link`);
    }
    if (place.checked !== undefined && !DATE.test(place.checked)) {
        throw new Error(`${name}: checked "${place.checked}" is not a YYYY-MM-DD date`);
    }
};

export const placeAll = (name: string, main: Place, also: Place[] = []) => {
    const use = placeTopic(name, main.topic, main.niche);
    checkProof(name, main);
    for (const place of also) {
        placeTopic(name, place.topic, place.niche);
        checkProof(name, place);
        if (place.topic === main.topic && place.niche === main.niche) {
            throw new Error(`${name}: also repeats its main place "${placeName(place)}"`);
        }
    }
    return use;
};
