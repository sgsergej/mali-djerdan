const menu = {
  main: [
    ["Бургер ћевап", "9,00", "Месо, тартар сос, зелена салата, гауда, помфрит"],
    ["Бањалучки ћевап", "9,90"],
    ["Ћевапи са три лука на кајмаку", "12,50"],
    ["Ћевапи са југа", "13,50"],
    ["Продимљене роштиљске кобасице", "12,50"],
    ["Пилеће бијело са роштиља", "12,50"],
    ["Пилећа бечка", "12,90"],
    ["Ролована пилећа џигерица у сланини", "12,50"],
    ["Тргана прасетина", "12,50", "У лепињи са тартар сосом и колслоу салатом"],
    ["Лесковачка мућкалица", "14,90"],
    ["Мабарица", "11,00", "Пикантна гулаш чорба са ноклицама, барањска љута паприка, вргањи, телећа плећка"],
    ["Скадарлијска пљеска", "17,50", "Пуњена урнебесом и чедар сиром"],
    ["Гурмански роловани стек", "21,00"],
    ["Ђердан плата", "36,00", "За двије особе · ћевапи, пилећи медаљони у кајмаку, продимљене роштиљске кобасице, пуњена пљескавица, помфрит, лепиња, тартар сос"],
    ["Димљена буткица", "26,00 КМ/кг"],
    ["Пливска пастрмка", "16,00", "1 комад, помфрит, маринада · посно"],
    ["Рибља чорба", "11,00", "Посно"]
  ],
  breakfast: [
    ["Доручак шампиона", "5,90", "5 јаја на око, сиролија и лепиња"],
    ["Омлет по жељи", "8,50", "Сир, шунка, сланина или паприка"],
    ["Домаћински доручак", "10,90", "3 јаја на око, 2 роштиљске кобасице, сланина, граове, парадајз"],
    ["Цицвара", "10,50"],
    ["Гравче на тавче", "11,90", "2 роштиљске кобасице"]
  ],
  salad: [
    ["Купус", "4,00"],
    ["Парадајз са сиром", "5,00"],
    ["Шопска", "6,00"],
    ["Белолучена паприка", "6,50", "Печена паприка у уљу"],
    ["Рибарска салата", "14,00", "Фригане кришке ослића, микс поврћа, кротони, маринада · посно"]
  ],
  side: [
    ["Урнебес", "2,50", "50 г"],
    ["Кајмак", "2,50", "50 г"],
    ["Помфрит", "3,00", "100 г"],
    ["Пекарски кромпир", "3,00", "100 г"]
  ],
  dessert: [
    ["Хурмашице", "3,90", "1 комад"],
    ["Баклава са пистацијом", "4,90", "3 комада"]
  ]
};

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

const tabs = [...document.querySelectorAll("[role=tab]")];
const panel = document.getElementById("menu-panel");

function selectMenu(selected) {
  for (const tab of tabs) {
    const active = selected === tab;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
  }
  const list = element("ul", "menu-list");
  for (const [name, price, detail] of menu[selected.dataset.key]) {
    const row = element("li", "dish");
    row.append(element("span", "dish-name", name));
    row.append(element("span", "price", price.includes("КМ") ? price : price + " КМ"));
    if (detail) row.append(element("p", "detail", detail));
    list.append(row);
  }
  panel.setAttribute("aria-labelledby", selected.id);
  panel.replaceChildren(list);
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectMenu(tab));
  tab.addEventListener("keydown", (event) => {
    let next;
    switch (event.key) {
      case "ArrowLeft": next = (index + tabs.length - 1) % tabs.length; break;
      case "ArrowRight": next = (index + 1) % tabs.length; break;
      case "Home": next = 0; break;
      case "End": next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    selectMenu(tabs[next]);
    tabs[next].focus();
  });
});
selectMenu(tabs[0]);

const reviews = [
  { text: "Врхунска услуга и храна! За сваку препоруку!", attribution: "Никола Солдатић" },
  { text: "Сјајна атмосфера, сјајна храна, све препоруке", attribution: "Михајло Гороња" },
  { text: "Храна се исплати сваку пару", attribution: "роске прод." }
];
const reviewRegion = document.getElementById("reviews");
if (reviews.length) {
  reviewRegion.hidden = false;
  const content = element("div", "review-content");
  const controls = element("div", "review-controls");
  const previous = element("button", "", "Претходна");
  const pause = element("button", "", "Паузирај");
  const next = element("button", "", "Сљедећа");
  controls.append(previous, pause, next);
  reviewRegion.append(content, controls);

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let index = 0;
  let paused = motion.matches;
  let timer;
  function showReview(step) {
    index = (index + step + reviews.length) % reviews.length;
    const review = reviews[index];
    const card = element("figure", "reviews-card");
    card.append(element("blockquote", "", "„" + review.text + "“"), element("figcaption", "", review.attribution));
    const outgoing = content.lastElementChild;
    if (!outgoing || motion.matches) {
      content.replaceChildren(card);
      return;
    }

    // Keep just the current and incoming cards during the transition.
    content.replaceChildren(outgoing, card);
    outgoing.getAnimations().forEach((animation) => animation.cancel());
    outgoing.setAttribute("aria-hidden", "true");
    const offset = step > 0 ? 100 : -100;
    const timing = { duration: 550, easing: "ease-in-out", fill: "both" };
    outgoing.animate([{ transform: "translateX(0)" }, { transform: "translateX(" + -offset + "%)" }], timing)
      .onfinish = () => outgoing.remove();
    card.animate([{ transform: "translateX(" + offset + "%)" }, { transform: "translateX(0)" }], timing);
  }
  function schedule() {
    clearInterval(timer);
    pause.textContent = paused ? "Покрени" : "Паузирај";
    content.setAttribute("aria-live", paused ? "polite" : "off");
    if (reviews.length > 1 && !paused && !document.hidden && !reviewRegion.matches(":hover, :focus-within")) {
      timer = setInterval(() => showReview(1), 4000);
    }
  }
  previous.onclick = () => showReview(-1);
  next.onclick = () => showReview(1);
  pause.onclick = () => { paused = !paused; schedule(); };
  reviewRegion.addEventListener("pointerenter", schedule);
  reviewRegion.addEventListener("pointerleave", schedule);
  reviewRegion.addEventListener("focusin", schedule);
  reviewRegion.addEventListener("focusout", () => setTimeout(schedule, 0));
  document.addEventListener("visibilitychange", schedule);
  motion.addEventListener("change", () => { paused = motion.matches; schedule(); });
  controls.hidden = reviews.length < 2;
  showReview(0);
  schedule();
}
