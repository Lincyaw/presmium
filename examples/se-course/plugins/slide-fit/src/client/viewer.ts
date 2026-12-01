// The rules are a stylesheet; a plugin's viewer extension is the place that loads it for the whole document, before the
// slides start, whichever page is opened first. A component's own stylesheet loads only with that component.
import './slide-fit.css'

export default function slideFit(): void {}
