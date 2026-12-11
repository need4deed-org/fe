import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import i18next from "i18next";
import { loadModule } from "./helpers/load-module.mjs";

const sectionPath = "src/components/MeetTheVolunteers/";
const { REELS } = loadModule(sectionPath + "reels.ts");

test("reel records match the supplied order and spelling", () => {
  assert.deepEqual(
    REELS.map(({ id, firstName }) => [id, firstName]),
    [
      ["DdoY8XGNiR-", "Alex"],
      ["DaiuqkiNZbT", "Margrét"],
      ["DZJ6R1XNrck", "Dana"],
      ["DX9Jrd-tCFW", "Alena"],
      ["DV-5W1KjdYu", "Ndiabel"],
      ["DUSrEe6De2f", "Ricardo"],
      ["DTKPoI0COti", "Iryna"],
      ["DSCcxPFDfJ3", "Anna"],
    ],
  );
});

const expected = {
  en: {
    title: "Meet the volunteers",
    notice: "Content is loaded from Instagram when you click.",
    more: "More on Instagram",
    load: "Load Instagram reel featuring {{firstName}}",
    frameTitle: "Instagram reel featuring {{firstName}}",
  },
  de: {
    title: "Meet the volunteers",
    notice: "Beim Anklicken werden Inhalte von Instagram geladen.",
    more: "Mehr auf Instagram",
    load: "Instagram-Reel mit {{firstName}} laden",
    frameTitle: "Instagram-Reel mit {{firstName}}",
  },
};

for (const [lang, strings] of Object.entries(expected)) {
  test(`${lang}: the section links to Need4Deed and activates only the selected reel`, async () => {
    const catalog = JSON.parse(readFileSync(new URL(`../public/locales/${lang}/translations.json`, import.meta.url)));
    assert.deepEqual(catalog.website.meetTheVolunteers, strings);
    const i18n = i18next.createInstance();
    await i18n.init({
      lng: lang,
      resources: { [lang]: { translation: catalog } },
      interpolation: { escapeValue: false },
    });
    const translation = { useTranslation: () => ({ t: i18n.t.bind(i18n) }) };
    const { MeetTheVolunteers } = loadModule(sectionPath + "MeetTheVolunteers.tsx", {
      "react-i18next": translation,
      "@/components/core/paginatedCards/PaginatedCards": { PaginatedCards: "carousel" },
      "@/components/styled/container": { FullWidthContainer: "div", SectionContainer: "section" },
      "@/components/styled/text": { Heading2: "h2" },
      "@/config/constants": { ScreenTypes: { MOBILE: "mobile", TABLET: "tablet", DESKTOP: "desktop" } },
      "./ReelCard": { ReelCard: "reel-card" },
      "./styles": { InstagramLink: "a" },
    });
    const [heading, carousel, link] = MeetTheVolunteers().props.children.props.children;
    assert.equal(heading.props.children, strings.title);
    assert.equal(link.props.href, "https://www.instagram.com/need4deed/");
    assert.equal(link.props.children, strings.more);
    assert.deepEqual(
      carousel.props.cards.map(({ key }) => key),
      REELS.map(({ id }) => id),
    );
    const active = [false, false];
    let cardIndex;
    const { ReelCard } = loadModule(sectionPath + "ReelCard.tsx", {
      "@phosphor-icons/react": { PlayCircleIcon: "svg" },
      react: {
        useId: () => `notice-${cardIndex}`,
        useState: () => {
          const index = cardIndex;
          return [active[index], (value) => (active[index] = value)];
        },
      },
      "react-i18next": translation,
      "./styles": { ReelViewport: "div", ReelFrame: "iframe", ReelPlaceholder: "button" },
    });
    const render = (index) => {
      cardIndex = index;
      return ReelCard(REELS[index]).props.children;
    };

    const placeholder = render(0);
    assert.equal(placeholder.type, "button");
    assert.equal(placeholder.props["aria-label"], strings.load.replace("{{firstName}}", "Alex"));
    assert.equal(placeholder.props.children[2].props.children, strings.notice);
    assert.equal(render(1).type, "button");

    placeholder.props.onClick();
    const iframe = render(0);
    assert.equal(iframe.type, "iframe");
    assert.equal(iframe.props.src, "https://www.instagram.com/reel/DdoY8XGNiR-/embed/");
    assert.equal(iframe.props.title, strings.frameTitle.replace("{{firstName}}", "Alex"));
    assert.equal(render(1).type, "button");
    const secondPlaceholder = render(1);
    secondPlaceholder.props.onClick();
    const secondFrame = render(1);
    assert.equal(secondFrame.props.src, "https://www.instagram.com/reel/DaiuqkiNZbT/embed/");
    assert.equal(secondFrame.props.title, strings.frameTitle.replace("{{firstName}}", "Margrét"));
    let focusCalls = 0;
    secondFrame.props.ref({ focus: () => focusCalls++ });
    assert.equal(focusCalls, 1);
  });
}
