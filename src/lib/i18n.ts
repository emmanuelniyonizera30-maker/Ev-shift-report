export type BuiltInLanguage = 'rw' | 'en' | 'fr' | 'sw';
export type Language = BuiltInLanguage | string;

export interface LanguageOption {
  code: string;
  shortLabel: string;
  label: string;
  isCustom?: boolean;
}

export const LANGUAGE_OPTIONS: ReadonlyArray<LanguageOption> = [
  { code: 'rw', shortLabel: 'RW', label: 'Kinyarwanda' },
  { code: 'en', shortLabel: 'EN', label: 'English' },
  { code: 'fr', shortLabel: 'FR', label: 'Français' },
  { code: 'sw', shortLabel: 'SW', label: 'Kiswahili' },
];

export interface CustomLanguageRecord {
  code: string;
  shortLabel: string;
  label: string;
  strings: Record<string, string>;
}

export interface Translations {
  // Header
  appTitle: string;
  rateLabel: string;
  rateUnit: string;
  rateAria: string;
  newReport: string;
  newReportShort: string;
  settingsBtn: string;
  settingsModalTitle: string;
  settingsModalSubtitle: string;
  settingsDoneBtn: string;
  languageAria: string;
  languageSectionTitle: string;
  settingsFleetTitle: string;
  settingsFleetPlaceholder: string;
  settingsFleetAddBtn: string;
  settingsFleetExists: string;
  settingsFleetCustomHint: string;
  settingsRemoveCustomAria: (name: string) => string;
  settingsAddLangTitle: string;
  settingsAddLangPlaceholder: string;
  settingsAddLangBtn: string;
  settingsAddLangLoading: string;
  settingsAddLangExists: string;
  settingsAddLangFailed: string;
  settingsAddLangHint: string;
  settingsRemoveLangAria: (name: string) => string;

  // Tabs
  inputModeAria: string;
  tabScan: string;
  tabManual: string;

  // Scanner panel
  scannerTitle: string;
  scannerSubtitle: string;
  scanAgain: string;
  removePhotoAria: string;
  uploadDropTitle: string;
  uploadDropDesc: string;
  uploadBtn: string;
  takePhotoBtn: string;
  uploadedImageAlt: string;
  scanningTitle: string;
  scanningSubtitle: string;
  replacePhoto: string;
  retakePhoto: string;
  scanErrorTitle: string;
  scanSuccessTitle: string;
  scanSuccessDefaultNote: string;
  fleetDetectedLabel: string;
  chooseFleetBtn: string;
  editFleetBtn: string;
  editReportBtn: string;
  hideEditorBtn: string;

  // Form sections & fields
  sectionShiftDetails: string;
  fieldDate: string;
  pickDateTitle: string;
  fieldOperators: string;
  operatorsPlaceholder: string;
  fieldShift: string;
  sectionKwh: string;
  ratePrefix: string;
  fieldStartKwh: string;
  fieldEndKwh: string;
  kwhUsedLabel: string;
  expectedSalesLabel: string;
  sectionMoMo: string;
  fieldStartMoMo: string;
  fieldEndMoMo: string;
  momoReceivedLabel: string;
  sectionFleet: string;
  fleetHint: string;
  addFleetBtn: string;
  fleetEmpty: string;
  fleetAccountAria: string;
  removeFleetAria: (account: string) => string;
  fleetAmountAria: (account: string) => string;
  totalFleetLabel: string;
  sectionCars: string;
  fieldCarsFound: string;
  fieldCarsLeft: string;

  // Derived kWh notes
  derivedKwhFromUsed: (kwh: string) => string;
  derivedKwhFromExpected: (kwh: string, expected: string, rate: string) => string;

  // Fleet modal
  fleetModalTitle: string;
  fleetModalSubtitle: string;
  closeAria: string;
  modeSingle: string;
  modeSplit: string;
  assignedLabel: string;
  splitBalanced: string;
  splitRemaining: (amount: string) => string;
  splitExceeded: (amount: string) => string;
  deleteAccountAria: string;
  addAnotherFleet: string;
  assignLater: string;
  confirmAmount: (amount: string) => string;
  tapToAssign: string;

  // Report preview
  summaryExpected: string;
  summaryTotal: string;
  differenceLabel: string;
  diffCalcTitle: string;
  diffPercentLabel: string;
  diffPercentFormulaHint: string;
  lossLabel: string;
  profitLabel: string;
  breakdownMoMo: string;
  breakdownFleet: string;
  breakdownLeftMinusFound: string;
  reportCardTitle: string;
  reportCardSubtitle: string;
  copyBtn: string;
  copiedBtn: string;
  shareWhatsAppBtn: string;

  // PWA Install & Offline
  installAppBtn: string;
  installAppShort: string;
  installAndroidGuideTitle: string;
  installAndroidStep1: string;
  installAndroidStep2: string;
  installIOSGuideTitle: string;
  installIOSStep1: string;
  installIOSStep2: string;
  offlineBanner: string;

  // WhatsApp report lines
  report: {
    date: string;
    shift: string;
    operators: string;
    startKwh: string;
    endKwh: string;
    expectedRwf: string;
    startMoMo: string;
    endMoMo: string;
    momoReceived: string;
    carsFound: string;
    carsLeft: string;
    totalAccounted: string;
    difference: string;
    loss: string;
    profit: string;
  };

  // Errors
  errors: {
    openFileFailed: string;
    genericScanFailed: string;
    missingImage: string;
    unsupportedFormat: string;
    imageTooLarge: string;
    invalidBase64: string;
    missingApiKey: string;
    authFailed: string;
    rateLimited: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  rw: {
    appTitle: 'EV Report System',
    rateLabel: 'Igiciro',
    rateUnit: 'Frw/kWh',
    rateAria: 'Igiciro cya kWh muri Frw',
    newReport: 'Raporo Nshya',
    newReportShort: 'Nshya',
    settingsBtn: 'Setingi',
    settingsModalTitle: 'Setingi za Raporo',
    settingsModalSubtitle: 'Hindura ururimi, itariki, shift, operators, n’igiciro cya kWh ahantu hamwe.',
    settingsDoneBtn: 'Byarangiye',
    languageAria: 'Hitamo ururimi',
    languageSectionTitle: 'Ururimi (Language)',
    settingsFleetTitle: 'Ongeramo Fleet Account',
    settingsFleetPlaceholder: 'Izina rya konti nshya ya Fleet...',
    settingsFleetAddBtn: 'Ongeramo',
    settingsFleetExists: 'Iyi konti ya Fleet isanzwe ihari.',
    settingsFleetCustomHint: 'Konti wongeyeho zibikwa burundu muri telefoni/mudasobwa.',
    settingsRemoveCustomAria: (name) => `Siba ${name}`,
    settingsAddLangTitle: 'Ongeramo Ururimi',
    settingsAddLangPlaceholder: 'Urugero: Kirundi, Luganda, Español...',
    settingsAddLangBtn: 'Ongeramo',
    settingsAddLangLoading: 'Birimo guhindurwa...',
    settingsAddLangExists: 'Urwo rurimi rusanzwe ruhari.',
    settingsAddLangFailed: 'Ntibyakunze kongeramo urwo rurimi. Ongera ugerageze.',
    settingsAddLangHint: 'Porogaramu yose ihita ihindurwa muri urwo rurimi kandi ikabikwa.',
    settingsRemoveLangAria: (name) => `Siba ururimi ${name}`,

    inputModeAria: 'Uburyo bwo kuzuza',
    tabScan: '📸 Shyiramo Ifoto',
    tabManual: '✍️ Kuzuza Nandika',

    scannerTitle: 'Ifoto ya Shift Summary',
    scannerSubtitle:
      'Shyiramo screenshot cyangwa ifoto ya MoMo na kWh screen — AI ihita ikora raporo ako kanya.',
    scanAgain: 'Ongera Usome',
    removePhotoAria: 'Siba ifoto',
    uploadDropTitle: 'Kanda ushyiremo screenshot cyangwa ifoto',
    uploadDropDesc:
      'Isoma Balance at the start, Balance at the end, Fleet accounts, Cars found/left on charge, na Expected RWF.',
    uploadBtn: 'Shyiramo Ifoto',
    takePhotoBtn: 'Fata Ifoto',
    uploadedImageAlt: 'Ifoto ya shift summary yashyizwemo kugira ngo isomwe',
    scanningTitle: 'AI yihuta iri gusoma ifoto...',
    scanningSubtitle: 'Ako kanya imibare iruzuzwa',
    replacePhoto: 'Simbuza Ifoto',
    retakePhoto: 'Ongera Ufate',
    scanErrorTitle: 'Ntibyakunze gusoma ifoto',
    scanSuccessTitle: 'Imibare yakuwe mu ifoto neza',
    scanSuccessDefaultNote:
      'Reba hasi niba imibare yose ihura n’ifoto, ushobora guhindura icyo ushaka mbere yo gukopora.',
    fleetDetectedLabel: 'Fleet yagaragaye:',
    chooseFleetBtn: 'Hitamo Konti ya Fleet',
    editFleetBtn: 'Hindura Fleet',
    editReportBtn: 'Hindura Raporo',
    hideEditorBtn: 'Funga Guhindura',

    sectionShiftDetails: 'Amakuru ya Shift',
    fieldDate: 'Itariki (DD/MM/YYYY)',
    pickDateTitle: 'Hitamo itariki',
    fieldOperators: 'Abakozi (Operators)',
    operatorsPlaceholder: 'Urugero: Emmanuel & Pacifique',
    fieldShift: 'Shift',
    sectionKwh: 'Kwh Meter',
    ratePrefix: 'Igiciro',
    fieldStartKwh: 'Kwh natangiranye',
    fieldEndKwh: 'Kwh nsozanyije',
    kwhUsedLabel: 'kWh Zakoreshejwe',
    expectedSalesLabel: 'Kwh / Frw nacuruje',
    sectionMoMo: 'Konti ya MoMo',
    fieldStartMoMo: 'Frw natangiranye MoMo',
    fieldEndMoMo: 'Frw nsozanyije kuri MoMo',
    momoReceivedLabel: 'Frw nacuruje (MoMo)',
    sectionFleet: 'Fleet Accounts',
    fleetHint: 'Konti zifite amafaranga > 0 nizo zonyine zigaragara muri raporo.',
    addFleetBtn: 'Ongeramo Fleet',
    fleetEmpty:
      'Nta konti ya Fleet irongerwamo. Kanda "Ongeramo Fleet" niba hari imodoka ya Fleet yacajwe.',
    fleetAccountAria: 'Izina rya konti ya Fleet',
    removeFleetAria: (account) => `Siba ${account}`,
    fleetAmountAria: (account) => `Amafaranga ya ${account} muri Frw`,
    totalFleetLabel: 'Fleet Yose',
    sectionCars: 'Imodoka Zicometse',
    fieldCarsFound: 'Imodoka nasanzeho zicometse',
    fieldCarsLeft: 'Imodoka nsizeho zicometse',

    derivedKwhFromUsed: (kwh) =>
      `kWh Used (${kwh} kWh) yakuwe mu ifoto — ushobora gushyiramo meter start/end nyayo.`,
    derivedKwhFromExpected: (kwh, expected, rate) =>
      `kWh (${kwh} kWh) yabazwe uhereye kuri Expected ${expected} Frw ÷ ${rate} Frw/kWh — ushobora guhindura start/end meter.`,

    fleetModalTitle: 'Fleet Accounts Zagaragaye',
    fleetModalSubtitle: 'Hitamo konti ya Fleet ibarirwaho',
    closeAria: 'Funga',
    modeSingle: 'Konti 1 (Yose)',
    modeSplit: 'Gabanya muri Konti',
    assignedLabel: 'Ibyashyizwemo:',
    splitBalanced: 'Amafaranga yose yagabanyijwe neza',
    splitRemaining: (amount) => `Hasigaye: ${amount} Frw`,
    splitExceeded: (amount) => `Birenzeho: ${amount} Frw`,
    deleteAccountAria: 'Siba konti',
    addAnotherFleet: 'Ongeramo Indi Konti ya Fleet',
    assignLater: 'Hitamo Nyuma',
    confirmAmount: (amount) => `Emeza (${amount} Frw)`,
    tapToAssign: 'Kanda konti uhite wemeza',

    summaryExpected: 'Kwh / Frw nacuruje',
    summaryTotal: 'Frw yose nacuruje',
    differenceLabel: 'Ikinyuranyo',
    diffCalcTitle: 'Uko ikinyuranyo cyabonetse',
    diffPercentLabel: 'Ijanisha ry’ikinyuranyo',
    diffPercentFormulaHint: '(Ikinyuranyo ÷ Kwh / Frw nacuruje) × 100',
    lossLabel: 'Igihombo',
    profitLabel: 'Inyungu',
    breakdownMoMo: 'MoMo',
    breakdownFleet: 'Fleet',
    breakdownLeftMinusFound: 'Nsizeho−Nasanzeho',
    reportCardTitle: 'Raporo ya WhatsApp',
    reportCardSubtitle: 'Ikora update ako kanya uko uhinduye imibare',
    copyBtn: '📋 Kopora Raporo',
    copiedBtn: 'Byakoporowe!',
    shareWhatsAppBtn: 'Ohereza kuri WhatsApp',

    installAppBtn: 'Shyira kuri Telefoni (App)',
    installAppShort: 'Install',
    installAndroidGuideTitle: 'Shyira iyi App kuri Android',
    installAndroidStep1: 'Muri Chrome, kanda utudomo 3 (⋮) hejuru iburyo.',
    installAndroidStep2:
      'Hitamo "Add to Home screen" (cyangwa "Install app" / "Ajouter à l’écran d’accueil") → kanda Add / Install. Ihita ijya kuri telefoni ifite logo ya EV Report!',
    installIOSGuideTitle: 'Shyira iyi App kuri iPhone',
    installIOSStep1: 'Muri Safari, kanda akamenyetso ka Share hasi.',
    installIOSStep2: 'Manuka uhitemo "Add to Home Screen".',
    offlineBanner: 'Nta interineti — Kuzuza nandika no gukopora birakora neza.',

    report: {
      date: 'Date',
      shift: 'Shift',
      operators: 'Operators',
      startKwh: 'Kwh natangiranye',
      endKwh: 'Kwh nsozanyije',
      expectedRwf: 'Kwh / Frw nacuruje',
      startMoMo: 'Frw natangiranye MoMo',
      endMoMo: 'Frw nsozanyije kuri MoMo',
      momoReceived: 'Frw nacuruje',
      carsFound: 'Imodoka nasanzeho zicometse',
      carsLeft: 'Imodoka nsizeho zicometse',
      totalAccounted: 'Frw yose nacuruje',
      difference: 'Ikinyuranyo',
      loss: 'Igihombo',
      profit: 'Inyungu',
    },

    errors: {
      openFileFailed: 'Ntibyakunze gufungura iyi foto. Hitamo indi foto (JPG cyangwa PNG).',
      genericScanFailed:
        'AI ntiyabashije gusoma iyi foto neza. Ongera ugerageze n’ifoto isobanutse cyangwa ukoreshe Kuzuza Nandika.',
      missingImage: 'Nta foto yoherejwe. Ongera ugerageze.',
      unsupportedFormat: 'Ubwoko bw’ifoto ntibwemewe. Koresha JPG, PNG, cyangwa WebP.',
      imageTooLarge: 'Ifoto ni nini cyane. Koresha ifoto iri munsi ya 10MB.',
      invalidBase64: 'Ifoto ntiyabashije gusomwa.',
      missingApiKey: 'Serivisi ya AI ntabwo irashyirwaho. Koresha Kuzuza Nandika.',
      authFailed: 'AI ntiyabashije kwemeza urufunguzo. Koresha Kuzuza Nandika.',
      rateLimited: 'AI ihuze gato. Tegereza amasegonda make wongere ugerageze.',
    },
  },

  en: {
    appTitle: 'EV Report System',
    rateLabel: 'Rate',
    rateUnit: 'Frw/kWh',
    rateAria: 'kWh rate in Frw per kWh',
    newReport: 'New Report',
    newReportShort: 'New',
    settingsBtn: 'Settings',
    settingsModalTitle: 'Report Settings',
    settingsModalSubtitle: 'Edit language, date, shift, operators, and kWh rate in one place.',
    settingsDoneBtn: 'Done',
    languageAria: 'Select language',
    languageSectionTitle: 'Language',
    settingsFleetTitle: 'Add Fleet Account',
    settingsFleetPlaceholder: 'New fleet account name...',
    settingsFleetAddBtn: 'Add',
    settingsFleetExists: 'This fleet account already exists.',
    settingsFleetCustomHint: 'Custom accounts you add are saved automatically.',
    settingsRemoveCustomAria: (name) => `Delete ${name}`,
    settingsAddLangTitle: 'Add Language',
    settingsAddLangPlaceholder: 'e.g. Kirundi, Luganda, Spanish...',
    settingsAddLangBtn: 'Add',
    settingsAddLangLoading: 'Translating...',
    settingsAddLangExists: 'This language already exists.',
    settingsAddLangFailed: 'Could not add this language. Please try again.',
    settingsAddLangHint: 'The entire app is translated automatically and saved.',
    settingsRemoveLangAria: (name) => `Remove language ${name}`,

    inputModeAria: 'Input mode',
    tabScan: '📸 Upload Image',
    tabManual: '✍️ Manual Entry',

    scannerTitle: 'Shift Summary Screenshot',
    scannerSubtitle:
      'Upload a screenshot or photo of the MoMo & kWh summary screen — AI builds the report automatically.',
    scanAgain: 'Scan Again',
    removePhotoAria: 'Remove photo',
    uploadDropTitle: 'Tap to upload a screenshot or photo',
    uploadDropDesc:
      'Reads Balance at the start, Balance at the end, Fleet accounts, Cars found/left on charge, and Expected RWF.',
    uploadBtn: 'Upload Image',
    takePhotoBtn: 'Take Photo',
    uploadedImageAlt: 'Uploaded shift summary screenshot for scanning',
    scanningTitle: 'Fast AI is reading your image...',
    scanningSubtitle: 'Extracting figures automatically',
    replacePhoto: 'Replace Photo',
    retakePhoto: 'Retake',
    scanErrorTitle: 'Could not scan image',
    scanSuccessTitle: 'Figures extracted successfully',
    scanSuccessDefaultNote:
      'Review the fields below against your screenshot — every value can be edited before copying.',
    fleetDetectedLabel: 'Fleet detected:',
    chooseFleetBtn: 'Assign Fleet Account',
    editFleetBtn: 'Edit Fleet',
    editReportBtn: 'Edit Report',
    hideEditorBtn: 'Done Editing',

    sectionShiftDetails: 'Shift Details',
    fieldDate: 'Date (DD/MM/YYYY)',
    pickDateTitle: 'Pick date',
    fieldOperators: 'Operators',
    operatorsPlaceholder: 'e.g. Emmanuel & Pacifique',
    fieldShift: 'Shift',
    sectionKwh: 'kWh Meter',
    ratePrefix: 'Rate',
    fieldStartKwh: 'Start kWh',
    fieldEndKwh: 'End kWh',
    kwhUsedLabel: 'kWh Used',
    expectedSalesLabel: 'Expected Meter Sales',
    sectionMoMo: 'MoMo Account',
    fieldStartMoMo: 'Start MoMo Balance',
    fieldEndMoMo: 'End MoMo Balance',
    momoReceivedLabel: 'MoMo Received',
    sectionFleet: 'Fleet Accounts',
    fleetHint: 'Only accounts with an amount > 0 appear in the final report.',
    addFleetBtn: 'Add Fleet Account',
    fleetEmpty:
      'No fleet accounts added yet. Tap "Add Fleet Account" if any fleet vehicle charged.',
    fleetAccountAria: 'Fleet account name',
    removeFleetAria: (account) => `Remove ${account}`,
    fleetAmountAria: (account) => `${account} amount in RWF`,
    totalFleetLabel: 'Total Fleet',
    sectionCars: 'Cars on Charge',
    fieldCarsFound: 'Cars found on charge',
    fieldCarsLeft: 'Cars left on charge',

    derivedKwhFromUsed: (kwh) =>
      `kWh Used (${kwh} kWh) was extracted from the image — you can enter exact start/end meter readings.`,
    derivedKwhFromExpected: (kwh, expected, rate) =>
      `kWh (${kwh} kWh) calculated from Expected ${expected} Frw ÷ ${rate} Frw/kWh — you can edit start/end meter readings.`,

    fleetModalTitle: 'Fleet Accounts Detected',
    fleetModalSubtitle: 'Choose which fleet account(s) to assign',
    closeAria: 'Close',
    modeSingle: '1 Account (All)',
    modeSplit: 'Split Across Accounts',
    assignedLabel: 'Assigned:',
    splitBalanced: 'Full amount assigned',
    splitRemaining: (amount) => `Remaining: ${amount} Frw`,
    splitExceeded: (amount) => `Exceeded by: ${amount} Frw`,
    deleteAccountAria: 'Delete account',
    addAnotherFleet: 'Add Another Fleet Account',
    assignLater: 'Assign Later',
    confirmAmount: (amount) => `Confirm (${amount} Frw)`,
    tapToAssign: 'Tap an account to assign',

    summaryExpected: 'Expected Meter Sales',
    summaryTotal: 'Total Accounted For',
    differenceLabel: 'Difference',
    diffCalcTitle: 'How the difference was calculated',
    diffPercentLabel: 'Difference Percentage',
    diffPercentFormulaHint: '(Difference ÷ Expected Meter Sales) × 100',
    lossLabel: 'Loss',
    profitLabel: 'Profit / Surplus',
    breakdownMoMo: 'MoMo',
    breakdownFleet: 'Fleet',
    breakdownLeftMinusFound: 'Left−Found',
    reportCardTitle: 'WhatsApp Report',
    reportCardSubtitle: 'Updates live as you edit any number',
    copyBtn: '📋 Copy Report',
    copiedBtn: 'Report Copied!',
    shareWhatsAppBtn: 'Share on WhatsApp',

    installAppBtn: 'Install App on Phone',
    installAppShort: 'Install',
    installAndroidGuideTitle: 'Install on Android',
    installAndroidStep1: 'In Chrome, tap the menu button (⋮) in the top-right corner.',
    installAndroidStep2: 'Tap "Install app" or "Add to Home screen" to install.',
    installIOSGuideTitle: 'Install on iPhone / iPad',
    installIOSStep1: 'In Safari, tap the Share button.',
    installIOSStep2: 'Scroll down and tap "Add to Home Screen".',
    offlineBanner: 'Offline mode — Manual entry and copying still work.',

    report: {
      date: 'Date',
      shift: 'Shift',
      operators: 'Operators',
      startKwh: 'Start kWh',
      endKwh: 'End kWh',
      expectedRwf: 'Expected Meter Sales',
      startMoMo: 'Start MoMo Balance',
      endMoMo: 'End MoMo Balance',
      momoReceived: 'MoMo Received',
      carsFound: 'Cars found on charge',
      carsLeft: 'Cars left on charge',
      totalAccounted: 'Total Accounted For',
      difference: 'Difference',
      loss: 'Loss',
      profit: 'Profit',
    },

    errors: {
      openFileFailed: 'Could not open this image. Please choose a JPG or PNG photo.',
      genericScanFailed:
        'AI could not read this image clearly. Try a clearer photo or switch to Manual Entry.',
      missingImage: 'No image data received. Please try again.',
      unsupportedFormat: 'Unsupported image format. Use JPG, PNG, or WebP.',
      imageTooLarge: 'Image is too large. Use a photo under 10MB.',
      invalidBase64: 'Invalid image data.',
      missingApiKey: 'Cloud AI service is not configured yet. Please use Manual Entry.',
      authFailed: 'Cloud AI authentication failed. Please use Manual Entry.',
      rateLimited: 'AI scanner is temporarily busy. Please wait a few seconds and retry.',
    },
  },

  fr: {
    appTitle: 'EV Report System',
    rateLabel: 'Tarif',
    rateUnit: 'Frw/kWh',
    rateAria: 'Tarif kWh en Frw par kWh',
    newReport: 'Nouveau Rapport',
    newReportShort: 'Nouveau',
    settingsBtn: 'Paramètres',
    settingsModalTitle: 'Paramètres du Rapport',
    settingsModalSubtitle: 'Modifiez la langue, la date, le quart, les opérateurs et le tarif kWh au même endroit.',
    settingsDoneBtn: 'Terminé',
    languageAria: 'Choisir la langue',
    languageSectionTitle: 'Langue',
    settingsFleetTitle: 'Ajouter un Compte Flotte',
    settingsFleetPlaceholder: 'Nom du nouveau compte flotte...',
    settingsFleetAddBtn: 'Ajouter',
    settingsFleetExists: 'Ce compte flotte existe déjà.',
    settingsFleetCustomHint: 'Les comptes personnalisés ajoutés sont enregistrés automatiquement.',
    settingsRemoveCustomAria: (name) => `Supprimer ${name}`,
    settingsAddLangTitle: 'Ajouter une Langue',
    settingsAddLangPlaceholder: 'ex. Kirundi, Luganda, Espagnol...',
    settingsAddLangBtn: 'Ajouter',
    settingsAddLangLoading: 'Traduction...',
    settingsAddLangExists: 'Cette langue existe déjà.',
    settingsAddLangFailed: 'Impossible d’ajouter cette langue. Réessayez.',
    settingsAddLangHint: 'Toute l’application est traduite automatiquement et enregistrée.',
    settingsRemoveLangAria: (name) => `Supprimer la langue ${name}`,

    inputModeAria: 'Mode de saisie',
    tabScan: '📸 Importer Image',
    tabManual: '✍️ Saisie Manuelle',

    scannerTitle: 'Capture du Résumé de Quart',
    scannerSubtitle:
      'Importez une capture d’écran MoMo et kWh — l’IA génère automatiquement le rapport.',
    scanAgain: 'Scanner à Nouveau',
    removePhotoAria: 'Supprimer la photo',
    uploadDropTitle: 'Appuyez pour importer une capture ou photo',
    uploadDropDesc:
      'Lit Balance at the start, Balance at the end, Fleet accounts, Cars found/left on charge et Expected RWF.',
    uploadBtn: 'Importer Image',
    takePhotoBtn: 'Prendre Photo',
    uploadedImageAlt: 'Capture du résumé de quart importée pour analyse',
    scanningTitle: 'L’IA rapide lit votre image...',
    scanningSubtitle: 'Extraction automatique des montants',
    replacePhoto: 'Remplacer',
    retakePhoto: 'Reprendre',
    scanErrorTitle: 'Impossible de lire l’image',
    scanSuccessTitle: 'Chiffres extraits avec succès',
    scanSuccessDefaultNote:
      'Vérifiez les valeurs ci-dessous — chaque champ peut être modifié avant de copier le rapport.',
    fleetDetectedLabel: 'Flotte détectée :',
    chooseFleetBtn: 'Attribuer Compte Flotte',
    editFleetBtn: 'Modifier Flotte',
    editReportBtn: 'Modifier le Rapport',
    hideEditorBtn: 'Fermer l’édition',

    sectionShiftDetails: 'Détails du Quart',
    fieldDate: 'Date (JJ/MM/AAAA)',
    pickDateTitle: 'Choisir une date',
    fieldOperators: 'Opérateurs',
    operatorsPlaceholder: 'ex. Emmanuel & Pacifique',
    fieldShift: 'Quart (Shift)',
    sectionKwh: 'Compteur kWh',
    ratePrefix: 'Tarif',
    fieldStartKwh: 'kWh début',
    fieldEndKwh: 'kWh fin',
    kwhUsedLabel: 'kWh Utilisés',
    expectedSalesLabel: 'Ventes Attendues',
    sectionMoMo: 'Compte MoMo',
    fieldStartMoMo: 'Solde MoMo début',
    fieldEndMoMo: 'Solde MoMo fin',
    momoReceivedLabel: 'MoMo Reçu',
    sectionFleet: 'Comptes Flotte',
    fleetHint: 'Seuls les comptes avec un montant > 0 apparaissent dans le rapport.',
    addFleetBtn: 'Ajouter Compte Flotte',
    fleetEmpty:
      'Aucun compte flotte ajouté. Appuyez sur « Ajouter Compte Flotte » si un véhicule de flotte a rechargé.',
    fleetAccountAria: 'Nom du compte flotte',
    removeFleetAria: (account) => `Supprimer ${account}`,
    fleetAmountAria: (account) => `Montant ${account} en RWF`,
    totalFleetLabel: 'Total Flotte',
    sectionCars: 'Véhicules en Charge',
    fieldCarsFound: 'Véhicules trouvés en charge',
    fieldCarsLeft: 'Véhicules laissés en charge',

    derivedKwhFromUsed: (kwh) =>
      `kWh utilisés (${kwh} kWh) extraits de l’image — vous pouvez saisir les relevés début/fin exacts.`,
    derivedKwhFromExpected: (kwh, expected, rate) =>
      `kWh (${kwh} kWh) calculés depuis Expected ${expected} Frw ÷ ${rate} Frw/kWh — modifiables manuellement.`,

    fleetModalTitle: 'Comptes Flotte Détectés',
    fleetModalSubtitle: 'Choisissez le(s) compte(s) flotte pour',
    closeAria: 'Fermer',
    modeSingle: '1 Compte (Total)',
    modeSplit: 'Répartir entre Comptes',
    assignedLabel: 'Attribué :',
    splitBalanced: 'Montant total réparti',
    splitRemaining: (amount) => `Reste : ${amount} Frw`,
    splitExceeded: (amount) => `Dépassement : ${amount} Frw`,
    deleteAccountAria: 'Supprimer le compte',
    addAnotherFleet: 'Ajouter un Autre Compte Flotte',
    assignLater: 'Plus Tard',
    confirmAmount: (amount) => `Confirmer (${amount} Frw)`,
    tapToAssign: 'Touchez un compte pour valider',

    summaryExpected: 'Ventes Attendues',
    summaryTotal: 'Total Comptabilisé',
    differenceLabel: 'Écart',
    diffCalcTitle: 'Comment l’écart a été calculé',
    diffPercentLabel: 'Pourcentage d’écart',
    diffPercentFormulaHint: '(Écart ÷ Ventes Attendues) × 100',
    lossLabel: 'Perte',
    profitLabel: 'Bénéfice / Surplus',
    breakdownMoMo: 'MoMo',
    breakdownFleet: 'Flotte',
    breakdownLeftMinusFound: 'Laissés−Trouvés',
    reportCardTitle: 'Rapport WhatsApp',
    reportCardSubtitle: 'Mise à jour en direct à chaque modification',
    copyBtn: '📋 Copier le Rapport',
    copiedBtn: 'Rapport Copié !',
    shareWhatsAppBtn: 'Partager sur WhatsApp',

    installAppBtn: 'Installer sur Téléphone',
    installAppShort: 'Installer',
    installAndroidGuideTitle: 'Installer sur Android',
    installAndroidStep1: 'Dans Chrome, appuyez sur le menu (⋮) en haut à droite.',
    installAndroidStep2: 'Choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».',
    installIOSGuideTitle: 'Installer sur iPhone / iPad',
    installIOSStep1: 'Dans Safari, appuyez sur le bouton Partager.',
    installIOSStep2: 'Faites défiler et appuyez sur « Sur l’écran d’accueil ».',
    offlineBanner: 'Mode hors ligne — La saisie manuelle et la copie fonctionnent toujours.',

    report: {
      date: 'Date',
      shift: 'Quart',
      operators: 'Opérateurs',
      startKwh: 'kWh début',
      endKwh: 'kWh fin',
      expectedRwf: 'Ventes attendues',
      startMoMo: 'Solde MoMo début',
      endMoMo: 'Solde MoMo fin',
      momoReceived: 'MoMo reçu',
      carsFound: 'Véhicules trouvés en charge',
      carsLeft: 'Véhicules laissés en charge',
      totalAccounted: 'Total comptabilisé',
      difference: 'Écart',
      loss: 'Perte',
      profit: 'Bénéfice',
    },

    errors: {
      openFileFailed: 'Impossible d’ouvrir cette image. Choisissez un fichier JPG ou PNG.',
      genericScanFailed:
        'L’IA n’a pas pu lire cette image clairement. Essayez une photo plus nette ou utilisez la Saisie Manuelle.',
      missingImage: 'Aucune image reçue. Veuillez réessayer.',
      unsupportedFormat: 'Format d’image non pris en charge. Utilisez JPG, PNG ou WebP.',
      imageTooLarge: 'Image trop volumineuse. Utilisez une photo de moins de 10 Mo.',
      invalidBase64: 'Données d’image invalides.',
      missingApiKey: 'Le service IA cloud n’est pas configuré. Utilisez la Saisie Manuelle.',
      authFailed: 'Échec d’authentification IA. Utilisez la Saisie Manuelle.',
      rateLimited: 'Le scanner IA est momentanément occupé. Réessayez dans quelques secondes.',
    },
  },

  sw: {
    appTitle: 'EV Report System',
    rateLabel: 'Bei',
    rateUnit: 'Frw/kWh',
    rateAria: 'Bei ya kWh kwa Frw',
    newReport: 'Ripoti Mpya',
    newReportShort: 'Mpya',
    settingsBtn: 'Mipangilio',
    settingsModalTitle: 'Mipangilio ya Ripoti',
    settingsModalSubtitle: 'Badilisha lugha, tarehe, zamu, wahudumu, na bei ya kWh mahali pamoja.',
    settingsDoneBtn: 'Nimemaliza',
    languageAria: 'Chagua lugha',
    languageSectionTitle: 'Lugha (Language)',
    settingsFleetTitle: 'Ongeza Akaunti ya Fleet',
    settingsFleetPlaceholder: 'Jina la akaunti mpya ya Fleet...',
    settingsFleetAddBtn: 'Ongeza',
    settingsFleetExists: 'Akaunti hii ya Fleet tayari ipo.',
    settingsFleetCustomHint: 'Akaunti mpya unazoongeza zinahifadhiwa moja kwa moja.',
    settingsRemoveCustomAria: (name) => `Futa ${name}`,
    settingsAddLangTitle: 'Ongeza Lugha',
    settingsAddLangPlaceholder: 'Mfano: Kirundi, Luganda, Kihispania...',
    settingsAddLangBtn: 'Ongeza',
    settingsAddLangLoading: 'Inatafsiri...',
    settingsAddLangExists: 'Lugha hii tayari ipo.',
    settingsAddLangFailed: 'Imeshindwa kuongeza lugha hii. Jaribu tena.',
    settingsAddLangHint: 'Programu yote itatafsiriwa moja kwa moja na kuhifadhiwa.',
    settingsRemoveLangAria: (name) => `Ondoa lugha ${name}`,

    inputModeAria: 'Njia ya kujaza',
    tabScan: '📸 Pakia Picha',
    tabManual: '✍️ Jaza Kwa Mkono',

    scannerTitle: 'Picha ya Muhtasari wa Zamu',
    scannerSubtitle:
      'Pakia picha ya skrini ya MoMo na kWh — AI itatengeneza ripoti moja kwa moja.',
    scanAgain: 'Soma Tena',
    removePhotoAria: 'Ondoa picha',
    uploadDropTitle: 'Gusa kupakia picha au screenshot',
    uploadDropDesc:
      'Inasoma Balance at the start, Balance at the end, Fleet accounts, Cars found/left on charge, na Expected RWF.',
    uploadBtn: 'Pakia Picha',
    takePhotoBtn: 'Piga Picha',
    uploadedImageAlt: 'Picha ya muhtasari wa zamu iliyopakiwa',
    scanningTitle: 'AI ya haraka inasoma picha yako...',
    scanningSubtitle: 'Inatoa takwimu moja kwa moja',
    replacePhoto: 'Badilisha Picha',
    retakePhoto: 'Piga Tena',
    scanErrorTitle: 'Imeshindwa kusoma picha',
    scanSuccessTitle: 'Takwimu zimesomwa kikamilifu',
    scanSuccessDefaultNote:
      'Kagua namba hapa chini — unaweza kubadilisha chochote kabla ya kunakili ripoti.',
    fleetDetectedLabel: 'Fleet iliyopatikana:',
    chooseFleetBtn: 'Chagua Akaunti ya Fleet',
    editFleetBtn: 'Badilisha Fleet',
    editReportBtn: 'Hariri Ripoti',
    hideEditorBtn: 'Funga Uhariri',

    sectionShiftDetails: 'Taarifa za Zamu',
    fieldDate: 'Tarehe (DD/MM/YYYY)',
    pickDateTitle: 'Chagua tarehe',
    fieldOperators: 'Wahudumu (Operators)',
    operatorsPlaceholder: 'Mfano: Emmanuel & Pacifique',
    fieldShift: 'Zamu (Shift)',
    sectionKwh: 'Mita ya kWh',
    ratePrefix: 'Bei',
    fieldStartKwh: 'kWh za kuanzia',
    fieldEndKwh: 'kWh za mwisho',
    kwhUsedLabel: 'kWh Zilizotumika',
    expectedSalesLabel: 'Mauzo Yanayotarajiwa',
    sectionMoMo: 'Akaunti ya MoMo',
    fieldStartMoMo: 'Salio la MoMo la kuanzia',
    fieldEndMoMo: 'Salio la MoMo la mwisho',
    momoReceivedLabel: 'MoMo Iliyopokelewa',
    sectionFleet: 'Akaunti za Fleet',
    fleetHint: 'Ni akaunti zenye kiasi > 0 pekee zinazoonekana kwenye ripoti.',
    addFleetBtn: 'Ongeza Fleet',
    fleetEmpty:
      'Hakuna akaunti ya Fleet iliyoongezwa bado. Bonyeza "Ongeza Fleet" ikiwa gari la Fleet lilichaji.',
    fleetAccountAria: 'Jina la akaunti ya Fleet',
    removeFleetAria: (account) => `Ondoa ${account}`,
    fleetAmountAria: (account) => `Kiasi cha ${account} kwa RWF`,
    totalFleetLabel: 'Jumla ya Fleet',
    sectionCars: 'Magari Yanayochajiwa',
    fieldCarsFound: 'Magari niliyokuta yakichajiwa',
    fieldCarsLeft: 'Magari niliyoyaacha yakichajiwa',

    derivedKwhFromUsed: (kwh) =>
      `kWh zilizotumika (${kwh} kWh) zimesomwa kwenye picha — unaweza kuweka usomaji sahihi wa mita.`,
    derivedKwhFromExpected: (kwh, expected, rate) =>
      `kWh (${kwh} kWh) zimekokotolewa kutoka Expected ${expected} Frw ÷ ${rate} Frw/kWh — unaweza kuhariri mita.`,

    fleetModalTitle: 'Akaunti za Fleet Zilizopatikana',
    fleetModalSubtitle: 'Chagua akaunti ya Fleet ya kuweka',
    closeAria: 'Funga',
    modeSingle: 'Akaunti 1 (Yote)',
    modeSplit: 'Gawa kwa Akaunti',
    assignedLabel: 'Iliyowekwa:',
    splitBalanced: 'Kiasi chote kimegawanywa',
    splitRemaining: (amount) => `Kilichobaki: ${amount} Frw`,
    splitExceeded: (amount) => `Imezidi kwa: ${amount} Frw`,
    deleteAccountAria: 'Futa akaunti',
    addAnotherFleet: 'Ongeza Akaunti Nyingine ya Fleet',
    assignLater: 'Baadaye',
    confirmAmount: (amount) => `Thibitisha (${amount} Frw)`,
    tapToAssign: 'Gusa akaunti kuthibitisha',

    summaryExpected: 'Mauzo Yanayotarajiwa',
    summaryTotal: 'Jumla Iliyohesabiwa',
    differenceLabel: 'Tofauti',
    diffCalcTitle: 'Jinsi tofauti ilivyopatikana',
    diffPercentLabel: 'Asilimia ya tofauti',
    diffPercentFormulaHint: '(Tofauti ÷ Mauzo Yanayotarajiwa) × 100',
    lossLabel: 'Hasara',
    profitLabel: 'Faida / Ziada',
    breakdownMoMo: 'MoMo',
    breakdownFleet: 'Fleet',
    breakdownLeftMinusFound: 'Niliyoacha−Niliyokuta',
    reportCardTitle: 'Ripoti ya WhatsApp',
    reportCardSubtitle: 'Inajisasisha papo hapo unapobadilisha namba',
    copyBtn: '📋 Nakili Ripoti',
    copiedBtn: 'Imenakiliwa!',
    shareWhatsAppBtn: 'Shiriki WhatsApp',

    installAppBtn: 'Weka App Kwenye Simu',
    installAppShort: 'Weka',
    installAndroidGuideTitle: 'Weka App Kwenye Android',
    installAndroidStep1: 'Kwenye Chrome, gusa menyu (⋮) juu kulia.',
    installAndroidStep2: 'Chagua "Install app" au "Add to Home screen".',
    installIOSGuideTitle: 'Weka App Kwenye iPhone',
    installIOSStep1: 'Kwenye Safari, gusa kitufe cha Share.',
    installIOSStep2: 'Shuka chini kisha uchague "Add to Home Screen".',
    offlineBanner: 'Hakuna mtandao — Kujaza kwa mkono na kunakili bado vinafanya kazi.',

    report: {
      date: 'Tarehe',
      shift: 'Zamu',
      operators: 'Wahudumu',
      startKwh: 'kWh za kuanzia',
      endKwh: 'kWh za mwisho',
      expectedRwf: 'Mauzo yanayotarajiwa',
      startMoMo: 'Salio la MoMo la kuanzia',
      endMoMo: 'Salio la MoMo la mwisho',
      momoReceived: 'MoMo iliyopokelewa',
      carsFound: 'Magari niliyokuta yakichajiwa',
      carsLeft: 'Magari niliyoyaacha yakichajiwa',
      totalAccounted: 'Jumla iliyohesabiwa',
      difference: 'Tofauti',
      loss: 'Hasara',
      profit: 'Faida',
    },

    errors: {
      openFileFailed: 'Imeshindwa kufungua picha hii. Chagua picha ya JPG au PNG.',
      genericScanFailed:
        'AI haikuweza kusoma picha hii vizuri. Jaribu picha iliyo wazi zaidi au tumia Jaza Kwa Mkono.',
      missingImage: 'Hakuna picha iliyotumwa. Jaribu tena.',
      unsupportedFormat: 'Aina ya picha hairuhusiwi. Tumia JPG, PNG, au WebP.',
      imageTooLarge: 'Picha ni kubwa mno. Tumia picha chini ya 10MB.',
      invalidBase64: 'Data ya picha si sahihi.',
      missingApiKey: 'Huduma ya AI haijasanidiwa bado. Tumia Jaza Kwa Mkono.',
      authFailed: 'Uthibitishaji wa AI umeshindikana. Tumia Jaza Kwa Mkono.',
      rateLimited: 'AI ina shughuli kwa sasa. Subiri sekunde chache ujaribu tena.',
    },
  },
};

const STORAGE_KEY = 'ev_shift_report_lang';
const CUSTOM_LANGS_KEY = 'ev_shift_custom_languages';

export function loadSavedLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && saved.trim()) return saved;
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return 'rw';
}

export function saveLanguage(lang: Language): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Ignore storage access errors
  }
}

export function loadCustomLanguages(): CustomLanguageRecord[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_LANGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CustomLanguageRecord =>
        item &&
        typeof item.code === 'string' &&
        typeof item.shortLabel === 'string' &&
        typeof item.label === 'string' &&
        typeof item.strings === 'object' &&
        item.strings !== null
    );
  } catch {
    return [];
  }
}

export function saveCustomLanguages(records: CustomLanguageRecord[]): void {
  try {
    window.localStorage.setItem(CUSTOM_LANGS_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage access errors
  }
}

export function getEnglishTemplateStrings(): Record<string, string> {
  const en = TRANSLATIONS.en;
  return {
    rateLabel: en.rateLabel,
    newReport: en.newReport,
    newReportShort: en.newReportShort,
    settingsBtn: en.settingsBtn,
    settingsModalTitle: en.settingsModalTitle,
    settingsModalSubtitle: en.settingsModalSubtitle,
    settingsDoneBtn: en.settingsDoneBtn,
    languageAria: en.languageAria,
    languageSectionTitle: en.languageSectionTitle,
    settingsFleetTitle: en.settingsFleetTitle,
    settingsFleetPlaceholder: en.settingsFleetPlaceholder,
    settingsFleetAddBtn: en.settingsFleetAddBtn,
    settingsFleetExists: en.settingsFleetExists,
    settingsFleetCustomHint: en.settingsFleetCustomHint,
    settingsAddLangTitle: en.settingsAddLangTitle,
    settingsAddLangPlaceholder: en.settingsAddLangPlaceholder,
    settingsAddLangBtn: en.settingsAddLangBtn,
    settingsAddLangLoading: en.settingsAddLangLoading,
    settingsAddLangExists: en.settingsAddLangExists,
    settingsAddLangFailed: en.settingsAddLangFailed,
    settingsAddLangHint: en.settingsAddLangHint,
    tabScan: en.tabScan,
    tabManual: en.tabManual,
    scannerTitle: en.scannerTitle,
    scannerSubtitle: en.scannerSubtitle,
    scanAgain: en.scanAgain,
    removePhotoAria: en.removePhotoAria,
    uploadDropTitle: en.uploadDropTitle,
    uploadDropDesc: en.uploadDropDesc,
    uploadBtn: en.uploadBtn,
    scanningTitle: en.scanningTitle,
    scanningSubtitle: en.scanningSubtitle,
    replacePhoto: en.replacePhoto,
    scanErrorTitle: en.scanErrorTitle,
    scanSuccessTitle: en.scanSuccessTitle,
    scanSuccessDefaultNote: en.scanSuccessDefaultNote,
    fleetDetectedLabel: en.fleetDetectedLabel,
    chooseFleetBtn: en.chooseFleetBtn,
    editFleetBtn: en.editFleetBtn,
    editReportBtn: en.editReportBtn,
    hideEditorBtn: en.hideEditorBtn,
    sectionShiftDetails: en.sectionShiftDetails,
    fieldDate: en.fieldDate,
    pickDateTitle: en.pickDateTitle,
    fieldOperators: en.fieldOperators,
    operatorsPlaceholder: en.operatorsPlaceholder,
    fieldShift: en.fieldShift,
    sectionKwh: en.sectionKwh,
    ratePrefix: en.ratePrefix,
    fieldStartKwh: en.fieldStartKwh,
    fieldEndKwh: en.fieldEndKwh,
    kwhUsedLabel: en.kwhUsedLabel,
    expectedSalesLabel: en.expectedSalesLabel,
    sectionMoMo: en.sectionMoMo,
    fieldStartMoMo: en.fieldStartMoMo,
    fieldEndMoMo: en.fieldEndMoMo,
    momoReceivedLabel: en.momoReceivedLabel,
    sectionFleet: en.sectionFleet,
    fleetHint: en.fleetHint,
    addFleetBtn: en.addFleetBtn,
    fleetEmpty: en.fleetEmpty,
    totalFleetLabel: en.totalFleetLabel,
    sectionCars: en.sectionCars,
    fieldCarsFound: en.fieldCarsFound,
    fieldCarsLeft: en.fieldCarsLeft,
    fleetModalTitle: en.fleetModalTitle,
    fleetModalSubtitle: en.fleetModalSubtitle,
    closeAria: en.closeAria,
    modeSingle: en.modeSingle,
    modeSplit: en.modeSplit,
    assignedLabel: en.assignedLabel,
    splitBalanced: en.splitBalanced,
    deleteAccountAria: en.deleteAccountAria,
    addAnotherFleet: en.addAnotherFleet,
    assignLater: en.assignLater,
    tapToAssign: en.tapToAssign,
    summaryExpected: en.summaryExpected,
    summaryTotal: en.summaryTotal,
    differenceLabel: en.differenceLabel,
    diffCalcTitle: en.diffCalcTitle,
    diffPercentLabel: en.diffPercentLabel,
    diffPercentFormulaHint: en.diffPercentFormulaHint,
    lossLabel: en.lossLabel,
    profitLabel: en.profitLabel,
    breakdownMoMo: en.breakdownMoMo,
    breakdownFleet: en.breakdownFleet,
    breakdownLeftMinusFound: en.breakdownLeftMinusFound,
    reportCardTitle: en.reportCardTitle,
    reportCardSubtitle: en.reportCardSubtitle,
    copyBtn: en.copyBtn,
    copiedBtn: en.copiedBtn,
    shareWhatsAppBtn: en.shareWhatsAppBtn,
    installAppBtn: en.installAppBtn,
    installAppShort: en.installAppShort,
    installAndroidGuideTitle: en.installAndroidGuideTitle,
    installAndroidStep1: en.installAndroidStep1,
    installAndroidStep2: en.installAndroidStep2,
    installIOSGuideTitle: en.installIOSGuideTitle,
    installIOSStep1: en.installIOSStep1,
    installIOSStep2: en.installIOSStep2,
    offlineBanner: en.offlineBanner,
    report_date: en.report.date,
    report_shift: en.report.shift,
    report_operators: en.report.operators,
    report_startKwh: en.report.startKwh,
    report_endKwh: en.report.endKwh,
    report_expectedRwf: en.report.expectedRwf,
    report_startMoMo: en.report.startMoMo,
    report_endMoMo: en.report.endMoMo,
    report_momoReceived: en.report.momoReceived,
    report_carsFound: en.report.carsFound,
    report_carsLeft: en.report.carsLeft,
    report_totalAccounted: en.report.totalAccounted,
    report_difference: en.report.difference,
    report_loss: en.report.loss,
    report_profit: en.report.profit,
  };
}

export function resolveTranslations(
  lang: Language,
  customLanguages: CustomLanguageRecord[]
): Translations {
  if (lang === 'rw' || lang === 'en' || lang === 'fr' || lang === 'sw') {
    return TRANSLATIONS[lang];
  }
  const found = customLanguages.find((item) => item.code === lang);
  if (!found) return TRANSLATIONS.rw;
  const s = found.strings;
  const base = TRANSLATIONS.en;
  const pick = (key: string, fallback: string) =>
    typeof s[key] === 'string' && s[key].trim() ? s[key].trim() : fallback;

  return {
    ...base,
    rateLabel: pick('rateLabel', base.rateLabel),
    newReport: pick('newReport', base.newReport),
    newReportShort: pick('newReportShort', base.newReportShort),
    settingsBtn: pick('settingsBtn', base.settingsBtn),
    settingsModalTitle: pick('settingsModalTitle', base.settingsModalTitle),
    settingsModalSubtitle: pick('settingsModalSubtitle', base.settingsModalSubtitle),
    settingsDoneBtn: pick('settingsDoneBtn', base.settingsDoneBtn),
    languageAria: pick('languageAria', base.languageAria),
    languageSectionTitle: pick('languageSectionTitle', base.languageSectionTitle),
    settingsFleetTitle: pick('settingsFleetTitle', base.settingsFleetTitle),
    settingsFleetPlaceholder: pick('settingsFleetPlaceholder', base.settingsFleetPlaceholder),
    settingsFleetAddBtn: pick('settingsFleetAddBtn', base.settingsFleetAddBtn),
    settingsFleetExists: pick('settingsFleetExists', base.settingsFleetExists),
    settingsFleetCustomHint: pick('settingsFleetCustomHint', base.settingsFleetCustomHint),
    settingsAddLangTitle: pick('settingsAddLangTitle', base.settingsAddLangTitle),
    settingsAddLangPlaceholder: pick('settingsAddLangPlaceholder', base.settingsAddLangPlaceholder),
    settingsAddLangBtn: pick('settingsAddLangBtn', base.settingsAddLangBtn),
    settingsAddLangLoading: pick('settingsAddLangLoading', base.settingsAddLangLoading),
    settingsAddLangExists: pick('settingsAddLangExists', base.settingsAddLangExists),
    settingsAddLangFailed: pick('settingsAddLangFailed', base.settingsAddLangFailed),
    settingsAddLangHint: pick('settingsAddLangHint', base.settingsAddLangHint),
    tabScan: pick('tabScan', base.tabScan),
    tabManual: pick('tabManual', base.tabManual),
    scannerTitle: pick('scannerTitle', base.scannerTitle),
    scannerSubtitle: pick('scannerSubtitle', base.scannerSubtitle),
    scanAgain: pick('scanAgain', base.scanAgain),
    removePhotoAria: pick('removePhotoAria', base.removePhotoAria),
    uploadDropTitle: pick('uploadDropTitle', base.uploadDropTitle),
    uploadDropDesc: pick('uploadDropDesc', base.uploadDropDesc),
    uploadBtn: pick('uploadBtn', base.uploadBtn),
    scanningTitle: pick('scanningTitle', base.scanningTitle),
    scanningSubtitle: pick('scanningSubtitle', base.scanningSubtitle),
    replacePhoto: pick('replacePhoto', base.replacePhoto),
    scanErrorTitle: pick('scanErrorTitle', base.scanErrorTitle),
    scanSuccessTitle: pick('scanSuccessTitle', base.scanSuccessTitle),
    scanSuccessDefaultNote: pick('scanSuccessDefaultNote', base.scanSuccessDefaultNote),
    fleetDetectedLabel: pick('fleetDetectedLabel', base.fleetDetectedLabel),
    chooseFleetBtn: pick('chooseFleetBtn', base.chooseFleetBtn),
    editFleetBtn: pick('editFleetBtn', base.editFleetBtn),
    editReportBtn: pick('editReportBtn', base.editReportBtn),
    hideEditorBtn: pick('hideEditorBtn', base.hideEditorBtn),
    sectionShiftDetails: pick('sectionShiftDetails', base.sectionShiftDetails),
    fieldDate: pick('fieldDate', base.fieldDate),
    pickDateTitle: pick('pickDateTitle', base.pickDateTitle),
    fieldOperators: pick('fieldOperators', base.fieldOperators),
    operatorsPlaceholder: pick('operatorsPlaceholder', base.operatorsPlaceholder),
    fieldShift: pick('fieldShift', base.fieldShift),
    sectionKwh: pick('sectionKwh', base.sectionKwh),
    ratePrefix: pick('ratePrefix', base.ratePrefix),
    fieldStartKwh: pick('fieldStartKwh', base.fieldStartKwh),
    fieldEndKwh: pick('fieldEndKwh', base.fieldEndKwh),
    kwhUsedLabel: pick('kwhUsedLabel', base.kwhUsedLabel),
    expectedSalesLabel: pick('expectedSalesLabel', base.expectedSalesLabel),
    sectionMoMo: pick('sectionMoMo', base.sectionMoMo),
    fieldStartMoMo: pick('fieldStartMoMo', base.fieldStartMoMo),
    fieldEndMoMo: pick('fieldEndMoMo', base.fieldEndMoMo),
    momoReceivedLabel: pick('momoReceivedLabel', base.momoReceivedLabel),
    sectionFleet: pick('sectionFleet', base.sectionFleet),
    fleetHint: pick('fleetHint', base.fleetHint),
    addFleetBtn: pick('addFleetBtn', base.addFleetBtn),
    fleetEmpty: pick('fleetEmpty', base.fleetEmpty),
    totalFleetLabel: pick('totalFleetLabel', base.totalFleetLabel),
    sectionCars: pick('sectionCars', base.sectionCars),
    fieldCarsFound: pick('fieldCarsFound', base.fieldCarsFound),
    fieldCarsLeft: pick('fieldCarsLeft', base.fieldCarsLeft),
    fleetModalTitle: pick('fleetModalTitle', base.fleetModalTitle),
    fleetModalSubtitle: pick('fleetModalSubtitle', base.fleetModalSubtitle),
    closeAria: pick('closeAria', base.closeAria),
    modeSingle: pick('modeSingle', base.modeSingle),
    modeSplit: pick('modeSplit', base.modeSplit),
    assignedLabel: pick('assignedLabel', base.assignedLabel),
    splitBalanced: pick('splitBalanced', base.splitBalanced),
    deleteAccountAria: pick('deleteAccountAria', base.deleteAccountAria),
    addAnotherFleet: pick('addAnotherFleet', base.addAnotherFleet),
    assignLater: pick('assignLater', base.assignLater),
    tapToAssign: pick('tapToAssign', base.tapToAssign),
    summaryExpected: pick('summaryExpected', base.summaryExpected),
    summaryTotal: pick('summaryTotal', base.summaryTotal),
    differenceLabel: pick('differenceLabel', base.differenceLabel),
    diffCalcTitle: pick('diffCalcTitle', base.diffCalcTitle),
    diffPercentLabel: pick('diffPercentLabel', base.diffPercentLabel),
    diffPercentFormulaHint: pick('diffPercentFormulaHint', base.diffPercentFormulaHint),
    lossLabel: pick('lossLabel', base.lossLabel),
    profitLabel: pick('profitLabel', base.profitLabel),
    breakdownMoMo: pick('breakdownMoMo', base.breakdownMoMo),
    breakdownFleet: pick('breakdownFleet', base.breakdownFleet),
    breakdownLeftMinusFound: pick('breakdownLeftMinusFound', base.breakdownLeftMinusFound),
    reportCardTitle: pick('reportCardTitle', base.reportCardTitle),
    reportCardSubtitle: pick('reportCardSubtitle', base.reportCardSubtitle),
    copyBtn: pick('copyBtn', base.copyBtn),
    copiedBtn: pick('copiedBtn', base.copiedBtn),
    shareWhatsAppBtn: pick('shareWhatsAppBtn', base.shareWhatsAppBtn),
    installAppBtn: pick('installAppBtn', base.installAppBtn),
    installAppShort: pick('installAppShort', base.installAppShort),
    installAndroidGuideTitle: pick('installAndroidGuideTitle', base.installAndroidGuideTitle),
    installAndroidStep1: pick('installAndroidStep1', base.installAndroidStep1),
    installAndroidStep2: pick('installAndroidStep2', base.installAndroidStep2),
    installIOSGuideTitle: pick('installIOSGuideTitle', base.installIOSGuideTitle),
    installIOSStep1: pick('installIOSStep1', base.installIOSStep1),
    installIOSStep2: pick('installIOSStep2', base.installIOSStep2),
    offlineBanner: pick('offlineBanner', base.offlineBanner),
    report: {
      date: pick('report_date', base.report.date),
      shift: pick('report_shift', base.report.shift),
      operators: pick('report_operators', base.report.operators),
      startKwh: pick('report_startKwh', base.report.startKwh),
      endKwh: pick('report_endKwh', base.report.endKwh),
      expectedRwf: pick('report_expectedRwf', base.report.expectedRwf),
      startMoMo: pick('report_startMoMo', base.report.startMoMo),
      endMoMo: pick('report_endMoMo', base.report.endMoMo),
      momoReceived: pick('report_momoReceived', base.report.momoReceived),
      carsFound: pick('report_carsFound', base.report.carsFound),
      carsLeft: pick('report_carsLeft', base.report.carsLeft),
      totalAccounted: pick('report_totalAccounted', base.report.totalAccounted),
      difference: pick('report_difference', base.report.difference),
      loss: pick('report_loss', base.report.loss),
      profit: pick('report_profit', base.report.profit),
    },
  };
}
