import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import i18next from "i18next";
import { createElement } from "react";
import { ServerStyleSheet } from "styled-components";
import { renderToStaticMarkup } from "react-dom/server";
import { loadModule } from "./helpers/load-module.mjs";

const sectionPath = "src/components/MeetTheVolunteers/";
const { LOCAL_VIDEOS, REELS } = loadModule(sectionPath + "reels.ts");

test("reel records match the supplied order and spelling", () => {
  assert.deepEqual(
    REELS.map(({ id, firstName }) => [id, firstName]),
    [
      ["DdoY8XGNiR-", "Alex"],
      ["DaiuqkiNZbT", "Margrét"],
      ["DZJ6R1XNrck", "Dana"],
      ["DQoBnrRCBTj", "Hesham"],
      ["DX9Jrd-tCFW", "Alena"],
      ["DUSrEe6De2f", "Ricardo"],
    ],
  );
});

const expectedCoverFiles = ["alex", "margret", "dana", "hesham", "alena", "ricardo"];
const expectedCoverPaths = expectedCoverFiles.map((name) => "/images/meet-the-volunteers/" + name + ".webp");

test("all six reels have the expected local WebP covers", () => {
  assert.deepEqual(
    REELS.map(({ cover }) => cover),
    expectedCoverPaths,
  );
  for (const cover of expectedCoverPaths) {
    const image = readFileSync(new URL(`../public${cover}`, import.meta.url));
    assert.equal(image.toString("ascii", 0, 4), "RIFF");
    assert.equal(image.toString("ascii", 8, 12), "WEBP");
  }
});

test("local videos have the approved order and local media associations", () => {
  const expected = [
    ["mohsen", "Mohsen"],
    ["chris", "Chris"],
    ["manar", "Manar"],
    ["anna", "Anna"],
  ];
  assert.deepEqual(
    LOCAL_VIDEOS,
    expected.map(([id, firstName]) => ({
      id,
      firstName,
      cover: "/images/meet-the-volunteers/" + id + ".webp",
      video: "/videos/meet-the-volunteers/" + id + ".mp4",
    })),
  );
  for (const { cover, video } of LOCAL_VIDEOS) {
    assert.equal(readFileSync(new URL("../public" + cover, import.meta.url)).toString("ascii", 8, 12), "WEBP");
    assert.equal(readFileSync(new URL("../public" + video, import.meta.url)).toString("ascii", 4, 8), "ftyp");
  }
});

const expected = {
  en: {
    title: "Meet the volunteers",
    notice: "Content is loaded from Instagram when you click.",
    more: "Visit Need4Deed on Instagram",
    instagramHeading: "More volunteer stories on Instagram",
    loadButton: "Load Instagram reel",
    play: "Play video featuring {{firstName}}",
    videoTitle: "Video featuring {{firstName}}",
    load: "Load Instagram reel featuring {{firstName}}",
    frameTitle: "Instagram reel featuring {{firstName}}",
  },
  de: {
    title: "Lerne die Freiwilligen kennen",
    notice: "Beim Anklicken werden Inhalte von Instagram geladen.",
    more: "Need4Deed auf Instagram besuchen",
    instagramHeading: "Mehr Geschichten von Freiwilligen auf Instagram",
    loadButton: "Instagram-Reel laden",
    play: "Video mit {{firstName}} abspielen",
    videoTitle: "Video mit {{firstName}}",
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
    const videoGrid = { current: null };
    const { MeetTheVolunteers } = loadModule(sectionPath + "MeetTheVolunteers.tsx", {
      "react-i18next": translation,
      "@/components/core/paginatedCards/PaginatedCards": { PaginatedCards: "carousel" },
      "@/components/styled/container": { FullWidthContainer: "div", SectionContainer: "section" },
      "@/components/styled/text": { Heading2: "h2", Heading3: "shared-h3" },
      "@/config/constants": { ScreenTypes: { MOBILE: "mobile", TABLET: "tablet", DESKTOP: "desktop" } },
      "./ReelCard": { ReelCard: "reel-card" },
      react: { useId: () => "notice", useRef: () => videoGrid },
      "./styles": {
        StoriesHeading: "h2",
        InstagramLink: "a",
        InstagramIntro: "div",
        InstagramPanel: "section",
        LocalVideoGrid: "div",
      },
    });
    const [heading, grid, panel] = MeetTheVolunteers().props.children.props.children;
    const [intro, carousel] = panel.props.children;
    const [subheading, privacy, link] = intro.props.children;
    assert.equal(heading.type, "h2");
    assert.equal(subheading.type, "shared-h3");
    assert.equal(subheading.props.children, strings.instagramHeading);
    assert.equal(privacy.props.children, strings.notice);
    assert.deepEqual(
      grid.props.children.map(({ key, props }) => ({ id: key, ...props })),
      LOCAL_VIDEOS,
    );
    const paused = [];
    const first = { paused: false, pause: () => paused.push("first") };
    const second = { paused: false, pause: () => assert.fail("Current video paused") };
    const idle = { paused: true, pause: () => assert.fail("Idle video paused") };
    grid.props.onPlayCapture({
      target: second,
      currentTarget: {
        querySelectorAll(selector) {
          assert.equal(selector, "video");
          return [first, second, idle];
        },
      },
    });
    assert.deepEqual(paused, ["first"]);
    videoGrid.current = { querySelectorAll: () => [first, idle] };
    paused.length = 0;
    assert.equal(heading.props.children, strings.title);
    assert.equal(link.props.href, "https://www.instagram.com/need4deed/");
    assert.equal(link.props.children, strings.more);
    assert.deepEqual(
      carousel.props.cards.map(({ key }) => key),
      REELS.map(({ id }) => id),
    );
    assert.deepEqual(
      carousel.props.cards.map(({ props }) => props.cover),
      expectedCoverPaths,
    );
    assert.deepEqual(carousel.props.cardsPerPageMap, { mobile: 1, tablet: 2, desktop: 3 });
    const fallbackReel = { id: "fallback-test", firstName: "Fallback" };
    const cards = [...REELS, fallbackReel, ...LOCAL_VIDEOS];
    const active = cards.map(() => false);
    const refs = cards.map(() => ({ current: null }));
    let cardIndex;
    const actions = [];
    const player = {
      focus: () => actions.push("focus"),
      play: () => {
        actions.push("play");
        return Promise.resolve();
      },
    };
    const { ReelCard } = loadModule(sectionPath + "ReelCard.tsx", {
      "@phosphor-icons/react": { PlayCircleIcon: "svg", InstagramLogoIcon: "svg" },
      react: {
        useRef: () => refs[cardIndex],
        useState: () => {
          const index = cardIndex;
          return [active[index], (value) => (active[index] = value)];
        },
      },
      "react-dom": {
        flushSync: (update) => {
          update();
          render(cardIndex).props.ref.current = player;
        },
      },
      "react-i18next": translation,
      "./styles": {
        LocalVideo: "video",
        ReelLoadLabel: "span",
        ReelPhoto: "span",
        ReelViewport: "div",
        ReelFrame: "iframe",
        ReelPlaceholder: "button",
        ReelCover: "img",
        ReelCoverCaption: "span",
        ReelCoverPlayIcon: "span",
      },
    });
    const render = (index) => {
      cardIndex = index;
      return ReelCard({
        ...cards[index],
        noticeId: privacy.props.id,
        onInstagramActivate: carousel.props.cards[index]?.props.onInstagramActivate,
      }).props.children;
    };

    cards.forEach(({ firstName, video }, index) => {
      const placeholder = render(index);
      assert.equal(placeholder.type, "button");
      assert.equal(placeholder.props.type, "button");
      assert.equal(
        placeholder.props["aria-label"],
        (video ? strings.play : strings.load).replace("{{firstName}}", firstName),
      );
      const children = placeholder.props.children.props.children;
      let name, icon, notice;
      if (cards[index].cover) {
        const [photo, caption] = children;
        const [cover, play, load] = photo.props.children;
        notice = load;
        assert.equal(cover.type, "img");
        assert.equal(cover.props.src, cards[index].cover);
        assert.equal(cover.props.alt, "");
        assert.equal(
          cover.props.$position,
          { DaiuqkiNZbT: "center bottom", "DX9Jrd-tCFW": "center 25%" }[cards[index].id],
        );
        assert.equal(play?.type, video ? "span" : undefined);
        assert.equal(caption.type, "span");
        icon = play?.props.children;
        name = caption.props.children;
      } else {
        [name, icon, notice] = children;
      }
      assert.equal(name.type, "strong");
      assert.equal(icon?.type, video ? "svg" : undefined);
      assert.equal(name.props.children, firstName);
      if (video) assert.equal(icon.props["aria-hidden"], "true");
      assert.equal(placeholder.props["aria-describedby"], video ? undefined : privacy.props.id);
      assert.equal(notice?.props.children[1], video ? undefined : strings.loadButton);
    });

    assert.deepEqual(paused, []);
    render(0).props.onClick();
    assert.deepEqual(paused, ["first"]);
    const iframe = render(0);
    const iframeHtml = renderToStaticMarkup(iframe);
    assert.match(iframeHtml, / allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"/);
    assert.match(iframeHtml, / allowfullscreen=""/i);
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
    const localIndex = REELS.length + 1;
    render(localIndex).props.onClick();
    const local = render(localIndex);
    assert.equal(local.type, "video");
    assert.equal(local.props.src, LOCAL_VIDEOS[0].video);
    assert.equal(local.props.poster, LOCAL_VIDEOS[0].cover);
    assert.equal(local.props.controls, true);
    assert.equal(local.props.playsInline, true);
    assert.equal(local.props.muted, undefined);
    assert.equal(local.props["aria-label"], strings.videoTitle.replace("{{firstName}}", "Mohsen"));
    assert.deepEqual(actions, ["focus", "play"]);
    assert.equal(render(localIndex + 1).type, "button");
  });
}

test("cover reserves a square photo area and active media reserves a vertical viewport", () => {
  const { ReelPhoto, ReelViewport, ReelPlaceholder, ReelCoverCaption, ReelCover } = loadModule(
    sectionPath + "styles.ts",
    {
      "@/components/styled/container": { BaseCard: "div" },
      "next/image": { default: "img" },
      "@/components/styled/text": { Heading2: "h2", Heading3: "shared-h3" },
      "@/config/constants": { screenSizeThresholds: { tablet: 768, desktop: 1440 } },
    },
  );
  const sheet = new ServerStyleSheet();
  try {
    renderToStaticMarkup(
      sheet.collectStyles(
        createElement(
          "div",
          null,
          createElement(
            ReelViewport,
            { $playing: false },
            createElement(ReelPlaceholder, null, createElement(ReelPhoto), createElement(ReelCoverCaption)),
          ),
          createElement(ReelViewport, { $playing: true }),
          createElement(ReelCover, { $position: "center bottom", alt: "" }),
        ),
      ),
    );
    const css = sheet.getStyleTags();
    assert.match(css, /object-position:center bottom;/);
    assert.match(css, /:focus-within:has\(> :is\(video, iframe\)\)\{outline:2px solid var\(--color-midnight\);/);
    assert.match(css, /position:relative;display:block;width:100%;aspect-ratio:1;/);
    assert.match(css, /aspect-ratio:9\/16;/);
    assert.match(
      css,
      /@media \(width < 768px\)\{[^}]*:has\(> iframe\)\{--active-reel-width:min\(320px,[^;]+;width:var\(--active-reel-width\);flex-shrink:0;margin-inline:calc\(/,
    );
    assert.match(css, /display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;/);
  } finally {
    sheet.seal();
  }
});
