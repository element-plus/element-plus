export default {
  name: 'ca',
  el: {
    breadcrumb: {
      label: 'Ruta de navegació',
    },
    colorpicker: {
      confirm: 'Confirmar',
      clear: 'Netejar',
      defaultLabel: 'selector de color',
      description:
        'el color actual és {color}. Premeu Retorn per seleccionar un color nou.',
      alphaLabel: 'seleccionar el valor alfa',
      alphaDescription: 'alfa {alpha}, el color actual és {color}',
      hueLabel: 'seleccionar el valor de to',
      hueDescription: 'to {hue}, el color actual és {color}',
      svLabel: 'seleccionar el valor de saturació i brillantor',
      svDescription:
        'saturació {saturation}, brillantor {brightness}, el color actual és {color}',
      predefineDescription: 'seleccionar {value} com a color',
    },
    datepicker: {
      now: 'Ara',
      today: 'Avui',
      cancel: 'Cancel·lar',
      clear: 'Netejar',
      confirm: 'Confirmar',
      dateTablePrompt:
        'Utilitzeu les tecles de fletxa i Retorn per seleccionar el dia del mes',
      monthTablePrompt:
        'Utilitzeu les tecles de fletxa i Retorn per seleccionar el mes',
      quarterTablePrompt:
        'Utilitzeu les tecles de fletxa i Retorn per seleccionar el trimestre',
      yearTablePrompt:
        "Utilitzeu les tecles de fletxa i Retorn per seleccionar l'any",
      selectedDate: 'Data seleccionada',
      selectDate: 'Seleccionar data',
      selectTime: 'Seleccionar hora',
      startDate: 'Data Inici',
      startTime: 'Hora Inici',
      endDate: 'Data Final',
      endTime: 'Hora Final',
      prevYear: 'Any anterior',
      nextYear: 'Pròxim Any',
      prevMonth: 'Mes anterior',
      nextMonth: 'Pròxim Mes',
      year: '',
      month1: 'Gener',
      month2: 'Febrer',
      month3: 'Març',
      month4: 'Abril',
      month5: 'Maig',
      month6: 'Juny',
      month7: 'Juliol',
      month8: 'Agost',
      month9: 'Setembre',
      month10: 'Octubre',
      month11: 'Novembre',
      month12: 'Desembre',
      weeks: {
        sun: 'Dg',
        mon: 'Dl',
        tue: 'Dt',
        wed: 'Dc',
        thu: 'Dj',
        fri: 'Dv',
        sat: 'Ds',
      },
      weeksFull: {
        sun: 'Diumenge',
        mon: 'Dilluns',
        tue: 'Dimarts',
        wed: 'Dimecres',
        thu: 'Dijous',
        fri: 'Divendres',
        sat: 'Dissabte',
      },
      months: {
        jan: 'Gen',
        feb: 'Febr',
        mar: 'Març',
        apr: 'Abr',
        may: 'Maig',
        jun: 'Juny',
        jul: 'Jul',
        aug: 'Ag',
        sep: 'Set',
        oct: 'Oct',
        nov: 'Nov',
        dec: 'Des',
      },
    },
    input: {
      characters: '{count} / {max} caràcters',
    },
    inputNumber: {
      decrease: 'disminuir el número',
      increase: 'augmentar el número',
    },
    select: {
      loading: 'Carregant',
      noMatch: 'No hi ha dades que coincideixin',
      noData: 'Sense Dades',
      placeholder: 'Seleccionar',
    },
    mention: {
      loading: 'Carregant',
    },
    dropdown: {
      toggleDropdown: 'Mostrar o amagar el menú desplegable',
    },
    cascader: {
      noMatch: 'No hi ha dades que coincideixin',
      loading: 'Carregant',
      placeholder: 'Seleccionar',
      noData: 'Sense Dades',
    },
    pagination: {
      goto: 'Anar a',
      pagesize: '/pàgina',
      total: 'Total {total}',
      pageClassifier: '',
      page: 'Pàgina',
      prev: 'Anar a la pàgina anterior',
      next: 'Anar a la pàgina següent',
      currentPage: 'pàgina {pager}',
      prevPages: '{pager} pàgines anteriors',
      nextPages: '{pager} pàgines següents',
      deprecationWarning:
        "S'han detectat usos obsolets, consulteu la documentació d'el-pagination per a més detalls",
    },
    dialog: {
      close: 'Tancar aquest diàleg',
    },
    drawer: {
      close: 'Tancar aquest diàleg',
    },
    messagebox: {
      title: 'Missatge',
      confirm: 'Acceptar',
      cancel: 'Cancel·lar',
      error: 'Entrada invàlida',
      close: 'Tancar aquest diàleg',
    },
    upload: {
      deleteTip: 'premi eliminar per descartar',
      delete: 'Eliminar',
      preview: 'Vista Prèvia',
      continue: 'Continuar',
    },
    slider: {
      defaultLabel: 'control lliscant entre {min} i {max}',
      defaultRangeStartLabel: 'seleccionar el valor inicial',
      defaultRangeEndLabel: 'seleccionar el valor final',
    },
    table: {
      emptyText: 'Sense Dades',
      confirmFilter: 'Confirmar',
      resetFilter: 'Netejar',
      clearFilter: 'Tot',
      sumText: 'Tot',
      selectAllLabel: 'Seleccionar totes les files',
      selectRowLabel: 'Seleccionar aquesta fila',
      expandRowLabel: 'Expandir aquesta fila',
      collapseRowLabel: 'Replegar aquesta fila',
      sortLabel: 'Ordenar per {column}',
      filterLabel: 'Filtrar per {column}',
    },
    tag: {
      close: 'Tancar aquesta etiqueta',
    },
    tour: {
      next: 'Següent',
      previous: 'Anterior',
      finish: 'Finalitzar',
      close: 'Tancar aquest diàleg',
    },
    tree: {
      emptyText: 'Sense Dades',
    },
    transfer: {
      noMatch: 'No hi ha dades que coincideixin',
      noData: 'Sense Dades',
      titles: ['Llista 1', 'Llista 2'],
      filterPlaceholder: 'Introdueix la paraula clau',
      noCheckedFormat: '{total} ítems',
      hasCheckedFormat: '{checked}/{total} seleccionats',
    },
    image: {
      error: 'HA FALLAT',
    },
    pageHeader: {
      title: 'Tornar',
    },
    popconfirm: {
      confirmButtonText: 'Sí',
      cancelButtonText: 'No',
    },
    qrcode: {
      label: 'QR code', // to be translated
      expired: 'QR code expired', // to be translated
      loading: 'Loading QR code', // to be translated
      scanned: 'QR code scanned', // to be translated
      refresh: 'Refresh', // to be translated
    },
    carousel: {
      leftArrow: 'Fletxa esquerra del carrusel',
      rightArrow: 'Fletxa dreta del carrusel',
      indicator: "Canviar el carrusel a l'índex {index}",
    },
    inputOTP: {
      groupLabel: 'Entrada de codi OTP',
      defaultLabel: 'Introduïu el caràcter {index} del codi OTP',
    },
  },
}
