import { createContext, useContext, useState } from "react";

const translations = {
  "it": {
    "hero": {
      "tagline": "a step",
      "taglineAccent": "forward",
      "ladder": {
        "title": "Book",
        "bid": "Bid",
        "price": "Prezzo",
        "ask": "Ask",
        "spread": "spread",
        "delta": "Delta cumulato",
        "imbalance": "Imbalance",
        "contracts": "Contratti"
      },
      "pulse": {
        "title": "Future · Movimento",
        "badge": "Illustrativo",
        "names": {
          "gc": "Oro",
          "nq": "Nasdaq 100",
          "es": "S&P 500"
        },
        "note": "Animazione dimostrativa con dati simulati · non sono quotazioni reali"
      }
    },
    "launch": {
      "barLabel": "Piattaforma in arrivo",
      "barOn": "dal",
      "barCta": "Iscriviti",
      "pageTitle": "Omniscent — la piattaforma apre il 31 gennaio",
      "landingLead": "Stiamo ricostruendo Omniscent da zero. Al momento non c'è nessun servizio attivo e nulla da acquistare: la piattaforma apre il 31 gennaio, e si entra solo dalla lista.",
      "overline": "Lancio",
      "title": "La piattaforma non è ancora aperta.",
      "titleAccent": "Apre il 31 gennaio.",
      "lead": "Stiamo ricostruendo Omniscent da zero. Non un'altra libreria di video: un sistema che legge la tua operatività reale e ti dice, in euro, dove stai perdendo. Fino all'apertura non c'è nulla da comprare — si entra solo dalla lista.",
      "bullets": [
        {
          "t": "Referto operativo",
          "d": "Carichi lo storico del tuo broker e ottieni la diagnosi: qualità di ingressi e uscite, consistenza del sizing, revenge trading, quanto ti è costato ogni errore ricorrente."
        },
        {
          "t": "Contratto pre-trade",
          "d": "Le tue regole applicate prima di entrare, non raccontate dopo. Tesi, invalidazione, rischio massimo. Se stai violando il tuo stesso metodo, lo leggi in quel momento."
        },
        {
          "t": "Drill su mercato storico",
          "d": "Ripetizioni misurate sulla singola decisione, con correzione immediata e la tua percentuale di accuratezza. Si impara facendo, non guardando."
        },
        {
          "t": "Process Score",
          "d": "Un punteggio sull'aderenza al processo, non sui rendimenti: il P&L a tre mesi è rumore, il processo si misura in due settimane."
        }
      ],
      "units": {
        "days": "giorni",
        "hours": "ore",
        "minutes": "minuti",
        "seconds": "secondi"
      },
      "openTitle": "La piattaforma è aperta.",
      "openDesc": "Il lancio è avvenuto. Entra con il tuo account o scrivici per l'accesso.",
      "openCta": "Vai al login",
      "formTitle": "Iscriviti al lancio",
      "formDesc": "Una sola email, il giorno dell'apertura. Chi è in lista entra prima e a condizioni riservate ai primi iscritti.",
      "justJoined": "nuova iscrizione",
      "name": "Nome (facoltativo)",
      "namePlaceholder": "Come ti chiami",
      "email": "Email",
      "emailPlaceholder": "la-tua@email.it",
      "interest": "Cosa ti interessa di più",
      "interests": [
        {
          "value": "software",
          "label": "Software di analisi e test avanzati"
        },
        {
          "value": "strategia",
          "label": "Validazione della mia strategia"
        },
        {
          "value": "formazione",
          "label": "Percorsi formativi"
        },
        {
          "value": "portafoglio",
          "label": "Tracciamento e miglioramento del mio portafoglio di investimento"
        },
        {
          "value": "consulenze",
          "label": "Consulenze private"
        }
      ],
      "consent": "Acconsento a ricevere un'email quando la piattaforma apre. Nessun altro uso del mio indirizzo.",
      "submit": "Iscrivimi alla lista",
      "sending": "Invio…",
      "noPayment": "Nessun pagamento ora · nessuna carta richiesta",
      "successTitle": "Sei in lista.",
      "successDesc": "Ti scrivo il 31 gennaio, all'apertura. Nessuna email nel frattempo — è una promessa, non una formula.",
      "alreadyTitle": "C'eri già.",
      "alreadyDesc": "Questo indirizzo è in lista da prima. Ti avviso all'apertura.",
      "invalidEmail": "Controlla l'indirizzo email.",
      "needConsent": "Serve il consenso per iscriverti.",
      "errorMsg": "Iscrizione non riuscita. Riprova tra poco o scrivi a support@omniscent.space.",
      "privacy": "Usiamo l'indirizzo solo per avvisarti dell'apertura, e non lo mostriamo mai in pagina. Se lasci il nome, il solo nome di battesimo può comparire tra le iscrizioni recenti: lascia il campo vuoto se preferisci di no. Puoi chiedere la cancellazione in qualsiasi momento scrivendo a support@omniscent.space.",
      "tierBadge": "Al lancio",
      "tierCta": "Iscriviti al lancio",
      "tierNote": "Non acquistabile ora",
      "scopeNote": "Non ancora disponibile",
      "plansNotice": "Questi sono i livelli previsti all'apertura del 31 gennaio. Oggi non sono acquistabili: i prezzi sono indicativi e chi è in lista avrà condizioni riservate.",
      "navCta": "Iscriviti al lancio",
      "heroCta": "Iscriviti al lancio"
    },
    "footer": {
      "rights": "Tutti i diritti riservati.",
      "risk": "I servizi OMNISCENT® hanno finalità esclusivamente formative e di analisi generale. Non costituiscono consulenza in materia di investimenti, raccomandazioni personalizzate né sollecitazione all'acquisto o alla vendita di strumenti finanziari. Il trading comporta un elevato livello di rischio e può comportare la perdita del capitale investito; le performance passate non sono indicative di risultati futuri. Prezzi IVA esclusa ove applicabile."
    }
  },
  "en": {
    "hero": {
      "tagline": "a step",
      "taglineAccent": "forward",
      "ladder": {
        "title": "Book",
        "bid": "Bid",
        "price": "Price",
        "ask": "Ask",
        "spread": "spread",
        "delta": "Cumulative delta",
        "imbalance": "Imbalance",
        "contracts": "Contracts"
      },
      "pulse": {
        "title": "Futures · Motion",
        "badge": "Illustrative",
        "names": {
          "gc": "Gold",
          "nq": "Nasdaq 100",
          "es": "S&P 500"
        },
        "note": "Demo animation with simulated data · not real market quotes"
      }
    },
    "launch": {
      "barLabel": "Platform coming",
      "barOn": "on",
      "barCta": "Join",
      "pageTitle": "Omniscent — the platform opens 31 January",
      "landingLead": "We are rebuilding Omniscent from scratch. There is no active service right now and nothing to buy: the platform opens on 31 January, and the only way in is the list.",
      "overline": "Launch",
      "title": "The platform isn't open yet.",
      "titleAccent": "It opens 31 January.",
      "lead": "We are rebuilding Omniscent from scratch. Not another video library: a system that reads your real trading record and tells you, in euros, where you are losing money. Nothing is for sale until opening day — the only way in is the list.",
      "bullets": [
        {
          "t": "Trading audit",
          "d": "Upload your broker history and get the diagnosis: entry and exit quality, sizing consistency, revenge trading, and what each recurring mistake has actually cost you."
        },
        {
          "t": "Pre-trade contract",
          "d": "Your rules applied before you enter, not recounted afterwards. Thesis, invalidation, maximum risk. If you are breaking your own method, you read it right then."
        },
        {
          "t": "Historical market drills",
          "d": "Measured repetitions on a single decision, with immediate correction and your own accuracy rate. Skill comes from doing, not watching."
        },
        {
          "t": "Process Score",
          "d": "A score on process adherence, not returns: three months of P&L is noise, process can be measured in two weeks."
        }
      ],
      "units": {
        "days": "days",
        "hours": "hours",
        "minutes": "minutes",
        "seconds": "seconds"
      },
      "openTitle": "The platform is open.",
      "openDesc": "Launch has happened. Sign in with your account or write to us for access.",
      "openCta": "Go to login",
      "formTitle": "Join the launch list",
      "formDesc": "One email, on opening day. People on the list get in first, on terms reserved for early members.",
      "justJoined": "just joined",
      "name": "Name (optional)",
      "namePlaceholder": "Your name",
      "email": "Email",
      "emailPlaceholder": "your@email.com",
      "interest": "What interests you most",
      "interests": [
        {
          "value": "software",
          "label": "Advanced analysis and testing software"
        },
        {
          "value": "strategia",
          "label": "Validating my strategy"
        },
        {
          "value": "formazione",
          "label": "Learning paths"
        },
        {
          "value": "portafoglio",
          "label": "Tracking and improving my investment portfolio"
        },
        {
          "value": "consulenze",
          "label": "Private consulting"
        }
      ],
      "consent": "I agree to receive one email when the platform opens. No other use of my address.",
      "submit": "Add me to the list",
      "sending": "Sending…",
      "noPayment": "No payment now · no card required",
      "successTitle": "You're on the list.",
      "successDesc": "I'll write on 31 January, at opening. Nothing in between — that's a promise, not a formula.",
      "alreadyTitle": "You were already in.",
      "alreadyDesc": "This address joined earlier. We'll let you know at opening.",
      "invalidEmail": "Please check the email address.",
      "needConsent": "Consent is required to join.",
      "errorMsg": "Sign-up failed. Try again shortly or write to support@omniscent.space.",
      "privacy": "We use your address only to tell you about the opening, and never show it on the page. If you leave a name, your first name alone may appear among recent sign-ups: leave the field empty if you would rather it did not. You can ask for removal at any time by writing to support@omniscent.space.",
      "tierBadge": "At launch",
      "tierCta": "Join the launch list",
      "tierNote": "Not purchasable yet",
      "scopeNote": "Not available yet",
      "plansNotice": "These are the levels planned for the 31 January opening. They cannot be bought today: prices are indicative and people on the list will get reserved terms.",
      "navCta": "Join the launch",
      "heroCta": "Join the launch"
    },
    "footer": {
      "rights": "All rights reserved.",
      "risk": "OMNISCENT® services are strictly educational and provide general analysis only. They do not constitute investment advice, personalized recommendations, or a solicitation to buy or sell financial instruments. Trading carries a high level of risk and can result in the loss of your invested capital; past performance is not indicative of future results. Prices exclude VAT where applicable."
    }
  }
};

const LangContext = createContext();

export function LangProvider({ children }) {
  const [lang, setLang] = useState("it");
  const t = translations[lang];
  const toggle = () => setLang((prev) => (prev === "it" ? "en" : "it"));
  return (
    <LangContext.Provider value={{ lang, t, toggle }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
