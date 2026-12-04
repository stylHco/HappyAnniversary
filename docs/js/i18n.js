// =====================================================
//  Languages: the words of the page itself (buttons, titles, hints).
//  The personal texts (letter, captions, tickets…) are translated in
//  private/config.js under  el: { … }  and stay encrypted.
//  Add a language: copy the "el" block, translate it, add it to LANGS.
// =====================================================
const LANGS = [["en", "EN"], ["el", "ΕΛ"]];
const I18N = {
  en: {
    title: "Happy Anniversary",
    langLabel: "Language",
    gDate: "A private exhibition",
    gTitle1: "a little", gTitle2: "Surprise",
    codeLabel: "Enter the code from your ticket",
    open: "Open", openIt: "Open it",
    gHint: "Sound on, please",
    errInsecure: "This address can't unlock it. Use the https link (GitHub Pages), localhost, or open index.html directly.",
    errMissing: "The locked files are missing. Run the lock tool, then upload the vault folder.",
    errWrong: "Not quite. Look at your ticket.",
    errOther: "Something went wrong. Reload and try again.",
    soundOn: "Sound on", soundOff: "Sound off", playSong: "Play our song", menu: "Menu",
    navTogether: "Together", navMemories: "Memories", navLetter: "The letter", navSurprise: "The surprise", navEnd: "Forever",
    photosCurator: "Photos (curator)",
    heroTitle1: "Happy", heroTitle2: "Anniversary",
    scrollDown: "Scroll down",
    badgeRing: "SCROLL SLOWLY ✦ HAPPY ANNIVERSARY ✦ ",
    ourStory: "Our story",
    togetherFor: "Together for",
    years: "years", months: "months", days: "days", hours: "hours", minutes: "minutes", seconds: "seconds",
    total: "That's {d} days, {h} hours, and every single one counted.",
    memories: "Memories",
    sl1: "Every story has a first page…", sl2: "…and a thousand little ones after it.", sl3: "These are some of ours.",
    yearByYear: "Year by year",
    usWord: "US", usCap: "Six years of us.",
    aLetter: "A letter",
    oneMore: "One more thing",
    invited1: "you're invited", invited2: "to a museum",
    openEnvelope: "Open the envelope", openHost: "Open the host pass", openGuest: "Open your ticket",
    forYou: "for you",
    tapEnvelope: "Tap the envelope", tapTicket: "Tap a ticket", sealing: "Sealing…", sealAgain: "Seal it again ♥",
    end1: "happy", end2: "anniversary",
    moreFireworks: "More fireworks ♥",
    photos: "Photos", curatorPin: "Curator PIN", done: "Done", wrongPin: "Wrong PIN.",
    ppNote: "Photos chosen here are saved on this phone only. To show one on every phone, tap <b>Save file</b>, put the file in the private/photos folder, run the lock tool and publish.",
    photo: "Photo", addPhoto: "Add a photo",
    upHere: "Uploaded on this phone", fromFolder: "From the photos folder", empty: "Empty",
    change: "Change", choosePhoto: "Choose photo", saveFile: "Save file", remove: "Remove",
    photoSaved: "Photo saved", cantKeep: "Added, but this browser can't keep it", notPhoto: "That file isn't a photo",
    savedName: "Saved {name}. Put it in private/photos and run the lock tool",
    close: "Close", tilt: "Tilt it · drag it", cView: "View",
    museum: "The Golden Dino Museum", museumSize: 58,
    accessCode: "Access code", scanMe: "Scan me", nfc: "NFC sticker<br>goes here"
  },
  el: {
    title: "Καλή Επέτειο",
    langLabel: "Γλώσσα",
    gDate: "Μια ιδιωτική έκθεση",
    gTitle1: "μια μικρή", gTitle2: "Έκπληξη",
    codeLabel: "Γράψε τον κωδικό από το εισιτήριό σου",
    open: "Άνοιξε", openIt: "Άνοιξέ το",
    gHint: "Με ήχο, παρακαλώ",
    errInsecure: "Αυτή η διεύθυνση δεν μπορεί να το ξεκλειδώσει. Χρησιμοποίησε τον σύνδεσμο https (GitHub Pages), το localhost ή άνοιξε απευθείας το index.html.",
    errMissing: "Λείπουν τα κλειδωμένα αρχεία. Τρέξε το εργαλείο κλειδώματος και ανέβασε τον φάκελο vault.",
    errWrong: "Όχι ακριβώς. Κοίτα το εισιτήριό σου.",
    errOther: "Κάτι πήγε στραβά. Ανανέωσε τη σελίδα και δοκίμασε ξανά.",
    soundOn: "Ήχος ανοιχτός", soundOff: "Ήχος κλειστός", playSong: "Παίξε το τραγούδι μας", menu: "Μενού",
    navTogether: "Μαζί", navMemories: "Αναμνήσεις", navLetter: "Το γράμμα", navSurprise: "Η έκπληξη", navEnd: "Για πάντα",
    photosCurator: "Φωτογραφίες (επιμελητής)",
    heroTitle1: "Καλή", heroTitle2: "Επέτειο",
    scrollDown: "Κύλησε προς τα κάτω",
    badgeRing: "ΚΥΛΗΣΕ ΑΡΓΑ ✦ ΚΑΛΗ ΕΠΕΤΕΙΟ ✦ Σ' ΑΓΑΠΩ ✦ ",
    ourStory: "Η ιστορία μας",
    togetherFor: "Μαζί εδώ και",
    years: "χρόνια", months: "μήνες", days: "μέρες", hours: "ώρες", minutes: "λεπτά", seconds: "δευτερόλεπτα",
    total: "Δηλαδή {d} μέρες και {h} ώρες, και κάθε μία μετράει.",
    memories: "Αναμνήσεις",
    sl1: "Κάθε ιστορία έχει μια πρώτη σελίδα…", sl2: "…και χιλιάδες μικρές μετά από αυτήν.", sl3: "Αυτές είναι μερικές από τις δικές μας.",
    yearByYear: "Χρόνο με τον χρόνο",
    usWord: "ΕΜΕΙΣ", usCap: "Έξι χρόνια μαζί.",
    aLetter: "Ένα γράμμα",
    oneMore: "Και κάτι ακόμα",
    invited1: "είσαι καλεσμένη", invited2: "σε ένα μουσείο",
    openEnvelope: "Άνοιξε τον φάκελο", openHost: "Άνοιξε το πάσο του οικοδεσπότη", openGuest: "Άνοιξε το εισιτήριό σου",
    forYou: "για σένα",
    tapEnvelope: "Πάτησε τον φάκελο", tapTicket: "Πάτησε ένα εισιτήριο", sealing: "Σφραγίζεται…", sealAgain: "Σφράγισέ τον ξανά ♥",
    end1: "καλή", end2: "επέτειο",
    moreFireworks: "Κι άλλα πυροτεχνήματα ♥",
    photos: "Φωτογραφίες", curatorPin: "PIN επιμελητή", done: "Έτοιμο", wrongPin: "Λάθος PIN.",
    ppNote: "Οι φωτογραφίες που διαλέγεις εδώ μένουν μόνο σε αυτό το κινητό. Για να φαίνεται μία σε όλα τα κινητά, πάτησε <b>Αποθήκευση αρχείου</b>, βάλε το αρχείο στον φάκελο private/photos, τρέξε το εργαλείο κλειδώματος και δημοσίευσε.",
    photo: "Φωτογραφία", addPhoto: "Πρόσθεσε φωτογραφία",
    upHere: "Ανέβηκε σε αυτό το κινητό", fromFolder: "Από τον φάκελο φωτογραφιών", empty: "Κενό",
    change: "Αλλαγή", choosePhoto: "Διάλεξε φωτογραφία", saveFile: "Αποθήκευση αρχείου", remove: "Αφαίρεση",
    photoSaved: "Η φωτογραφία αποθηκεύτηκε", cantKeep: "Προστέθηκε, αλλά αυτός ο browser δεν μπορεί να την κρατήσει", notPhoto: "Αυτό το αρχείο δεν είναι φωτογραφία",
    savedName: "Αποθηκεύτηκε το {name}. Βάλ' το στο private/photos και τρέξε το εργαλείο κλειδώματος",
    close: "Κλείσιμο", tilt: "Γείρε το · σύρε το", cView: "Δες",
    museum: "Το Χρυσό Μουσείο Δεινοσαύρων", museumSize: 38,
    accessCode: "Κωδικός πρόσβασης", scanMe: "Σκάναρέ με", nfc: "Εδώ μπαίνει<br>το NFC"
  }
};

let LANG = "en";
try { const s = localStorage.getItem("annivLang"); if (I18N[s]) LANG = s; } catch (e) {}
document.documentElement.lang = LANG;
// a language switch reloads the page; hide the gate while it reopens itself
try { if (sessionStorage.getItem("annivResume")) document.documentElement.classList.add("resuming"); } catch (e) {}

function t(key, vars) {
  let s = (I18N[LANG] && I18N[LANG][key]) ?? I18N.en[key] ?? key;
  if (vars) for (const k in vars) s = String(s).split(`{${k}}`).join(vars[k]);
  return s;
}

// fills every [data-l] (text), [data-l-html] (markup) and [data-l-aria] (aria-label)
function applyLang(root = document) {
  document.documentElement.lang = LANG;
  document.title = t("title");
  root.querySelectorAll("[data-l]").forEach(el => { el.textContent = t(el.dataset.l); delete el.dataset.text; });
  root.querySelectorAll("[data-l-html]").forEach(el => { el.innerHTML = t(el.dataset.lHtml); });
  root.querySelectorAll("[data-l-aria]").forEach(el => el.setAttribute("aria-label", t(el.dataset.lAria)));
  root.querySelectorAll(".lang").forEach(g => {
    g.setAttribute("aria-label", t("langLabel"));
    g.innerHTML = LANGS.map(([code, label]) => `<button type="button" data-lang="${code}" lang="${code}" aria-pressed="${code === LANG}">${label}</button>`).join("");
  });
}

// the personal config, with the chosen language laid over the English original
function localize(cfg) {
  const over = cfg && cfg[LANG];
  if (LANG === "en" || !over) return cfg;
  const plain = v => v && typeof v === "object" && !Array.isArray(v);
  const merge = (a, b) => {
    if (b === undefined) return a;
    if (Array.isArray(a) && Array.isArray(b) && b.every(plain)) return a.map((x, i) => merge(x, b[i])).concat(b.slice(a.length));
    if (plain(a) && plain(b)) { const o = { ...a }; for (const k in b) o[k] = merge(a[k], b[k]); return o; }
    return b;
  };
  return merge(cfg, over);
}
