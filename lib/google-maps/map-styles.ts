// Google's map in this site's colours, for day and evening.

type Palette = { land: string; street: string; park: string; water: string; text: string };

const DAY: Palette = { land: "#e6ece2", street: "#ffffff", park: "#c2d6bd", water: "#a9c9c9", text: "#3a5653" };
const EVENING: Palette = { land: "#1a3536", street: "#2a4a49", park: "#1f4a40", water: "#0b1c20", text: "#abc3bb" };

function build({ land, street, park, water, text }: Palette): google.maps.MapTypeStyle[] {
  return [
    { elementType: "geometry", stylers: [{ color: land }] },
    { elementType: "labels.text.fill", stylers: [{ color: text }] },
    { elementType: "labels.text.stroke", stylers: [{ color: land }] },
    { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
    { featureType: "road", elementType: "geometry", stylers: [{ color: street }] },
    { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
    { featureType: "poi.park", elementType: "geometry", stylers: [{ color: park }] },
    { featureType: "transit", stylers: [{ visibility: "off" }] },
    { featureType: "water", elementType: "geometry", stylers: [{ color: water }] },
  ];
}

export const MAP_STYLES = { day: build(DAY), evening: build(EVENING) };
