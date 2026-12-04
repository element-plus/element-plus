export default {
  name: 'eu',
  el: {
    breadcrumb: {
      label: 'Nabigazio-bidea',
    },
    colorpicker: {
      confirm: 'Ados',
      clear: 'Garbitu',
      defaultLabel: 'kolore-hautatzailea',
      description:
        'uneko kolorea {color} da. Sakatu Sartu kolore berri bat hautatzeko.',
      alphaLabel: 'hautatu alfa balioa',
      alphaDescription: 'alfa {alpha}, uneko kolorea {color} da',
      hueLabel: 'hautatu ñabardura-balioa',
      hueDescription: 'ñabardura {hue}, uneko kolorea {color} da',
      svLabel: 'hautatu saturazio- eta distira-balioa',
      svDescription:
        'saturazioa {saturation}, distira {brightness}, uneko kolorea {color} da',
      predefineDescription: 'hautatu {value} kolore gisa',
    },
    datepicker: {
      now: 'Orain',
      today: 'Gaur',
      cancel: 'Utzi',
      clear: 'Garbitu',
      confirm: 'Ados',
      dateTablePrompt:
        'Erabili gezi-teklak eta Sartu hilabeteko eguna hautatzeko',
      monthTablePrompt: 'Erabili gezi-teklak eta Sartu hilabetea hautatzeko',
      quarterTablePrompt:
        'Erabili gezi-teklak eta Sartu hiruhilekoa hautatzeko',
      yearTablePrompt: 'Erabili gezi-teklak eta Sartu urtea hautatzeko',
      selectedDate: 'Hautatutako data',
      selectDate: 'Hautatu data',
      selectTime: 'Hautatu ordua',
      startDate: 'Hasierako data',
      startTime: 'Hasierako ordua',
      endDate: 'Amaierako data',
      endTime: 'Amaierako ordua',
      prevYear: 'Aurreko urtea',
      nextYear: 'Hurrengo urtea',
      prevMonth: 'Aurreko hilabetea',
      nextMonth: 'Hurrengo hilabetea',
      year: '',
      month1: 'Urtarrila',
      month2: 'Otsaila',
      month3: 'Martxoa',
      month4: 'Apirila',
      month5: 'Maiatza',
      month6: 'Ekaina',
      month7: 'Uztaila',
      month8: 'Abuztua',
      month9: 'Iraila',
      month10: 'Urria',
      month11: 'Azaroa',
      month12: 'Abendua',
      weeks: {
        sun: 'ig.',
        mon: 'al.',
        tue: 'ar.',
        wed: 'az.',
        thu: 'og.',
        fri: 'ol.',
        sat: 'lr.',
      },
      weeksFull: {
        sun: 'Igandea',
        mon: 'Astelehena',
        tue: 'Asteartea',
        wed: 'Asteazkena',
        thu: 'Osteguna',
        fri: 'Ostirala',
        sat: 'Larunbata',
      },
      months: {
        jan: 'urt',
        feb: 'ots',
        mar: 'mar',
        apr: 'api',
        may: 'mai',
        jun: 'eka',
        jul: 'uzt',
        aug: 'abu',
        sep: 'ira',
        oct: 'urr',
        nov: 'aza',
        dec: 'abe',
      },
    },
    input: {
      characters: '{count} / {max} karaktere',
    },
    inputNumber: {
      decrease: 'txikitu zenbakia',
      increase: 'handitu zenbakia',
    },
    select: {
      loading: 'Kargatzen',
      noMatch: 'Bat datorren daturik ez',
      noData: 'Daturik ez',
      placeholder: 'Hautatu',
    },
    mention: {
      loading: 'Kargatzen',
    },
    dropdown: {
      toggleDropdown: 'Erakutsi edo ezkutatu goitibeherako menua',
    },
    cascader: {
      noMatch: 'Bat datorren daturik ez',
      loading: 'Kargatzen',
      placeholder: 'Hautatu',
      noData: 'Daturik ez',
    },
    pagination: {
      goto: 'Joan',
      pagesize: '/orria',
      total: 'Guztira {total}',
      pageClassifier: '',
      page: 'Orria',
      prev: 'Joan aurreko orrira',
      next: 'Joan hurrengo orrira',
      currentPage: '{pager}. orria',
      prevPages: 'Aurreko {pager} orriak',
      nextPages: 'Hurrengo {pager} orriak',
      deprecationWarning:
        'Zaharkitutako erabilerak detektatu dira; xehetasun gehiagorako, ikusi el-pagination dokumentazioa',
    },
    dialog: {
      close: 'Itxi elkarrizketa-koadro hau',
    },
    drawer: {
      close: 'Itxi elkarrizketa-koadro hau',
    },
    messagebox: {
      title: 'Mezua',
      confirm: 'Ados',
      cancel: 'Utzi',
      error: 'Sarrera baliogabea',
      close: 'Itxi elkarrizketa-koadro hau',
    },
    upload: {
      deleteTip: 'sakatu Ezabatu kentzeko',
      delete: 'Ezabatu',
      preview: 'Aurrebista',
      continue: 'Jarraitu',
    },
    slider: {
      defaultLabel: 'graduatzailea {min} eta {max} artean',
      defaultRangeStartLabel: 'hautatu hasierako balioa',
      defaultRangeEndLabel: 'hautatu amaierako balioa',
    },
    table: {
      emptyText: 'Daturik ez',
      confirmFilter: 'Baieztatu',
      resetFilter: 'Berrezarri',
      clearFilter: 'Guztia',
      sumText: 'Batura',
      selectAllLabel: 'Hautatu errenkada guztiak',
      selectRowLabel: 'Hautatu errenkada hau',
      expandRowLabel: 'Zabaldu errenkada hau',
      collapseRowLabel: 'Tolestu errenkada hau',
      sortLabel: 'Ordenatu {column} zutabearen arabera',
      filterLabel: 'Iragazi {column} zutabearen arabera',
    },
    tag: {
      close: 'Itxi etiketa hau',
    },
    tour: {
      next: 'Hurrengoa',
      previous: 'Aurrekoa',
      finish: 'Bukatu',
      close: 'Itxi elkarrizketa-koadro hau',
    },
    tree: {
      emptyText: 'Daturik ez',
    },
    transfer: {
      noMatch: 'Bat datorren daturik ez',
      noData: 'Daturik ez',
      titles: ['Zerrenda 1', 'Zerrenda 2'],
      filterPlaceholder: 'Sartu gako-hitza',
      noCheckedFormat: '{total} elementu',
      hasCheckedFormat: '{checked}/{total} hautatuta',
    },
    image: {
      error: 'HUTS EGIN DU',
    },
    pageHeader: {
      title: 'Atzera',
    },
    popconfirm: {
      confirmButtonText: 'Bai',
      cancelButtonText: 'Ez',
    },
    qrcode: {
      label: 'QR code', // to be translated
      expired: 'QR code expired', // to be translated
      loading: 'Loading QR code', // to be translated
      scanned: 'QR code scanned', // to be translated
      refresh: 'Refresh', // to be translated
    },
    carousel: {
      leftArrow: 'Karruselaren ezkerreko gezia',
      rightArrow: 'Karruselaren eskuineko gezia',
      indicator: 'Aldatu karrusela {index}. indizera',
    },
    inputOTP: {
      groupLabel: 'OTP sarrera',
      defaultLabel: 'Sartu OTP kodearen {index}. karakterea',
    },
  },
}
