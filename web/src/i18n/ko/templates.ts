import type { Catalog } from '../registry';

/** Korean – templates. */
export default {
  'Geladen: {forms} Formulare, {workflows} Workflows, {articles} Hilfe-Artikel, {routines} Routinen': '불러왔어요: 양식 {forms}개, 워크플로 {workflows}개, 도움말 문서 {articles}개, 루틴 {routines}개',
  'Nicht alles ging: {list}': '일부를 처리하지 못했어요: {list}',
  'Vorlagen von {brand}': '{brand} 템플릿',
  'Fertige Startpakete für eine ganze Firma – mit einem Klick in einen Sub-Account geladen. Workflows kommen als Entwurf, Hilfe-Artikel als Entwurf.': '회사 전체를 위한 완성형 스타터 키트예요. 클릭 한 번으로 하위 계정에 불러와요. 워크플로와 도움말 문서는 초안으로 들어와요.',
  'hier geladen': '여기에 불러옴',
  '{pipelines} Pipelines · {forms} Formulare · {workflows} Workflows · {templates} E-Mail-Vorlagen · {articles} Hilfe-Artikel · {dashboards} Dashboard · {routines} Routinen': '파이프라인 {pipelines}개 · 양식 {forms}개 · 워크플로 {workflows}개 · 이메일 템플릿 {templates}개 · 도움말 문서 {articles}개 · 대시보드 {dashboards}개 · 루틴 {routines}개',
  'In Sub-Account laden': '하위 계정에 불러오기',
  '„{name}“ laden': '“{name}” 불러오기',
  'Abbrechen': '취소',
  'Lädt …': '불러오는 중…',
  'Laden': '불러오기',
  'Ziel-Sub-Account': '대상 하위 계정',
  'Workflows gleich aktivieren (sonst als Entwurf – empfohlen, bis E-Mail-Versand und Texte geprüft sind)': '워크플로를 바로 활성화 (이메일 발송과 문구를 확인할 때까지는 초안 유지 권장)',
  'Diese Vorlage ist hier schon geladen – ein zweites Mal legt alles doppelt an.': '이 템플릿은 이미 불러왔어요. 한 번 더 불러오면 모든 항목이 중복돼요.',
  'Pipelines': '파이프라인',
  'Formulare': '양식',
  'Workflows': '워크플로',
  'Fügt alles als Kopie hinzu. Bestehendes bleibt unverändert; ein leerer Sub-Account bekommt statt der Standard-Pipeline die Pipelines der Vorlage.': 'Adds everything as a copy. Nothing existing is changed; an empty sub-account gets the template’s pipelines instead of the default pipeline.', // en
  'Branchen-Starterpakete': 'Industry starter kits', // en
  'Ein fertiger Account für lokale Betriebe: Website, Terminkalender, Formular, Pipeline, Automationen, Nachrichten und eine Checkliste bis zum Start – auf Englisch oder Spanisch, je nach Kundensprache des Accounts.': 'A ready-made account for local businesses: website, booking calendar, form, pipeline, automations, messages and a go-live checklist. English or Spanish, depending on the account’s customer language.', // en
  'Website ansehen': 'Preview website', // en
  '„{name}“ ist geladen: Website, Kalender, Formular, {workflows} Workflows und eine Checkliste mit {n} Aufgaben.': '“{name}” is loaded: website, calendar, form, {workflows} workflows and a checklist with {n} tasks.', // en
} satisfies Catalog;
