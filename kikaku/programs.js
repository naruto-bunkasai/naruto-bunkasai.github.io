// 企画ページの描画。晴菜さんの programs.js（2026-11-17）から、確認用の企画選択欄を外し、
// 中身を ../assets/kikaku.js（トップのカードと共通）から読む形にしたもの。
(() => {
  const list = window.KIKAKU || [];
  const programs = Object.fromEntries(list.map(p => [p.id, p]));
  const PART = window.KIKAKU_PART || {};
  const page = document.getElementById("festival-page");
  const IMG = id => "../assets/img/kikaku/" + id + ".webp";

  function text(id, value) { document.getElementById(id).textContent = value; }
  function lines(id, values, tag) {
    const node = document.getElementById(id);
    node.replaceChildren();
    values.forEach((value, index) => {
      if (index) node.append(document.createElement(tag));
      node.append(document.createTextNode(value));
    });
  }

  function render(key) {
    if (!programs[key]) key = list[0].id;
    const program = programs[key];
    page.className = program.theme;
    page.style.setProperty("--image-position", program.position);
    document.title = program.name + "｜鳴門文化祭";
    // 検索向け（2026-11-19）：企画ごとの正規のURLと説明文。pages.dev の写しで開かれても github.io を正規とする
    document.querySelector('link[rel="canonical"]').href = "https://naruto-bunkasai.github.io/kikaku/?program=" + key;
    document.querySelector('meta[name="description"]').content = program.name + "｜" + program.description + "（鳴門文化祭 -Berry happy-。2026年12月5日（土）、鳴門市北灘町のTODAベリーファームで開催）";
    text("breadcrumb-title", program.name);
    text("program-english", program.english);
    text("program-tag", PART[program.part] || "");
    lines("program-title", program.title, "wbr");
    lines("program-catch", program.catch, "br");
    text("about-heading", program.heading);
    text("program-description", program.description);
    // 2026-11-30：開催・参加案内の項目が全部そろった企画は、「準備しています」ではなく最新情報の案内にする（本人の指示）
    const complete = program.rows.every(name => program.information?.[name]);
    text("coming-eyebrow", complete ? "LATEST INFO" : "COMING SOON");
    text("coming-heading", complete ? "当日の最新情報は、公式Instagramで。" : "詳しい内容を、準備しています。");
    text("coming-description", program.pending);
    text("coming-status", program.status);
    const image = document.getElementById("program-image");
    image.src = IMG(key);
    image.alt = program.alt;

    const caution = document.getElementById("program-caution");
    caution.hidden = !program.caution;
    if (program.caution) lines("program-caution-text", program.caution, "br");

    // メニューと料金（2026-11-29）
    const menu = document.getElementById("menu");
    menu.hidden = !program.menu;
    const groups = document.getElementById("menu-groups");
    groups.replaceChildren();
    if (program.menu) {
      text("menu-eyebrow", program.menu.eyebrow || "MENU");
      text("menu-heading", program.menu.heading || "メニュー");
      const note = document.getElementById("menu-note");
      note.hidden = !program.menu.note;
      note.textContent = program.menu.note || "";
      for (const g of program.menu.groups) {
        const box = document.createElement("section");
        box.className = "menu-group";
        const head = document.createElement("div");
        head.className = "menu-head";
        const h = document.createElement("h3");
        h.textContent = g.name;
        head.append(h);
        if (g.price) {
          const badge = document.createElement("span");
          badge.className = "menu-badge";
          badge.textContent = g.price;
          head.append(badge);
        }
        box.append(head);
        if (g.where) {
          const where = document.createElement("p");
          where.className = "menu-where";
          where.textContent = g.where;
          box.append(where);
        }
        const ul = document.createElement("ul");
        for (const item of g.items) {
          const li = document.createElement("li");
          const name = document.createElement("span");
          name.className = "menu-name";
          name.textContent = item.name;
          li.append(name);
          if (item.price) {
            const dots = document.createElement("span");
            dots.className = "menu-dots";
            dots.setAttribute("aria-hidden", "true");
            const price = document.createElement("span");
            price.className = "menu-price";
            price.textContent = item.price;
            li.append(dots, price);
          }
          ul.append(li);
        }
        box.append(ul);
        groups.append(box);
      }
    }

    // タイムテーブル（2026-11-27）
    const tt = document.getElementById("timetable");
    tt.hidden = !program.timetable;
    const ttList = document.getElementById("timetable-list");
    ttList.replaceChildren();
    for (const item of program.timetable || []) {
      const li = document.createElement("li");
      if (item.kind) li.className = "is-" + item.kind;
      const time = document.createElement("span");
      time.className = "tt-time";
      time.textContent = item.end ? item.start + "〜" + item.end : item.start + "〜";
      const body = document.createElement("span");
      body.className = "tt-body";
      const name = document.createElement("strong");
      name.textContent = item.name;
      body.append(name);
      if (item.who) {
        const who = document.createElement("small");
        who.textContent = item.who;
        body.append(who);
      }
      li.append(time, body);
      ttList.append(li);
    }

    const information = document.getElementById("program-information");
    information.replaceChildren();
    for (const name of program.rows) {
      const row = document.createElement("div");
      const term = document.createElement("dt");
      const value = document.createElement("dd");
      term.textContent = name;
      const confirmed = program.information?.[name];
      value.className = confirmed ? "" : "pending";
      value.textContent = confirmed || "順次公開";
      row.append(term, value);
      information.append(row);
    }

    // ほかの企画：一覧の並びで、この企画の次から3つ
    const related = document.getElementById("related-list");
    related.replaceChildren();
    const keys = list.map(p => p.id);
    const index = keys.indexOf(key);
    const ordered = [...keys.slice(index + 1), ...keys.slice(0, index)].slice(0, 3);
    for (const candidate of ordered) {
      const item = programs[candidate];
      const link = document.createElement("a");
      link.className = "related";
      link.href = "?program=" + candidate;
      const picture = document.createElement("img");
      picture.src = IMG(candidate);
      picture.alt = "";
      picture.width = 95;
      picture.height = 76;
      picture.loading = "lazy";
      const label = document.createElement("div");
      const tag = document.createElement("small");
      tag.textContent = PART[item.part] || "";
      const title = document.createElement("strong");
      title.textContent = item.name;
      const arrow = document.createElement("span");
      arrow.textContent = "→";
      arrow.setAttribute("aria-hidden", "true");
      label.append(tag, title);
      link.append(picture, label, arrow);
      related.append(link);
    }
  }

  render(new URLSearchParams(location.search).get("program"));
})();
