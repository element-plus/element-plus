export default {
  name: 'tr',
  el: {
    breadcrumb: {
      label: 'Gezinti yolu',
    },
    colorpicker: {
      confirm: 'Onayla',
      clear: 'Temizle',
      defaultLabel: 'renk seçici',
      description:
        'geçerli renk {color}. yeni bir renk seçmek için Enter tuşuna bas.',
      alphaLabel: 'alfa değerini seç',
      alphaDescription: 'alfa {alpha}, geçerli renk {color}',
      hueLabel: 'ton değerini seç',
      hueDescription: 'ton {hue}, geçerli renk {color}',
      svLabel: 'doygunluk ve parlaklık değerini seç',
      svDescription:
        'doygunluk {saturation}, parlaklık {brightness}, geçerli renk {color}',
      predefineDescription: 'renk olarak {value} değerini seç',
    },
    datepicker: {
      now: 'Şimdi',
      today: 'Bugün',
      cancel: 'İptal',
      clear: 'Temizle',
      confirm: 'Onayla',
      dateTablePrompt:
        'Ayın gününü seçmek için ok tuşlarını ve Enter tuşunu kullan',
      monthTablePrompt: 'Ayı seçmek için ok tuşlarını ve Enter tuşunu kullan',
      quarterTablePrompt:
        'Çeyreği seçmek için ok tuşlarını ve Enter tuşunu kullan',
      yearTablePrompt: 'Yılı seçmek için ok tuşlarını ve Enter tuşunu kullan',
      selectedDate: 'Seçili tarih',
      selectDate: 'Tarih seç',
      selectTime: 'Saat seç',
      startDate: 'Başlangıç Tarihi',
      startTime: 'Başlangıç Saati',
      endDate: 'Bitiş Tarihi',
      endTime: 'Bitiş Saati',
      prevYear: 'Önceki Yıl',
      nextYear: 'Sonraki Yıl',
      prevMonth: 'Önceki Ay',
      nextMonth: 'Sonraki Ay',
      year: '',
      month1: 'Ocak',
      month2: 'Şubat',
      month3: 'Mart',
      month4: 'Nisan',
      month5: 'Mayıs',
      month6: 'Haziran',
      month7: 'Temmuz',
      month8: 'Ağustos',
      month9: 'Eylül',
      month10: 'Ekim',
      month11: 'Kasım',
      month12: 'Aralık',
      weeks: {
        sun: 'Paz',
        mon: 'Pzt',
        tue: 'Sal',
        wed: 'Çar',
        thu: 'Per',
        fri: 'Cum',
        sat: 'Cmt',
      },
      weeksFull: {
        sun: 'Pazar',
        mon: 'Pazartesi',
        tue: 'Salı',
        wed: 'Çarşamba',
        thu: 'Perşembe',
        fri: 'Cuma',
        sat: 'Cumartesi',
      },
      months: {
        jan: 'Oca',
        feb: 'Şub',
        mar: 'Mar',
        apr: 'Nis',
        may: 'May',
        jun: 'Haz',
        jul: 'Tem',
        aug: 'Ağu',
        sep: 'Eyl',
        oct: 'Eki',
        nov: 'Kas',
        dec: 'Ara',
      },
    },
    input: {
      characters: '{count} / {max} karakter',
    },
    inputNumber: {
      decrease: 'sayıyı azalt',
      increase: 'sayıyı artır',
    },
    select: {
      loading: 'Yükleniyor',
      noMatch: 'Eşleşen veri bulunamadı',
      noData: 'Veri yok',
      placeholder: 'Seç',
    },
    mention: {
      loading: 'Yükleniyor',
    },
    dropdown: {
      toggleDropdown: 'Açılır menüyü aç/kapat',
    },
    cascader: {
      noMatch: 'Eşleşen veri bulunamadı',
      loading: 'Yükleniyor',
      placeholder: 'Seç',
      noData: 'Veri yok',
    },
    pagination: {
      goto: 'Git',
      pagesize: '/sayfa',
      total: 'Toplam {total}',
      pageClassifier: '',
      page: 'Sayfa',
      prev: 'Önceki sayfaya git',
      next: 'Sonraki sayfaya git',
      currentPage: 'sayfa {pager}',
      prevPages: 'Önceki {pager} sayfa',
      nextPages: 'Sonraki {pager} sayfa',
      deprecationWarning:
        'Kullanımdan kaldırılmış kullanım biçimleri algılandı, ayrıntılar için el-pagination belgelerine bak',
    },
    dialog: {
      close: 'Bu iletişim kutusunu kapat',
    },
    drawer: {
      close: 'Bu iletişim kutusunu kapat',
    },
    messagebox: {
      title: 'Mesaj',
      confirm: 'Onayla',
      cancel: 'İptal',
      error: 'Geçersiz giriş',
      close: 'Bu iletişim kutusunu kapat',
    },
    upload: {
      deleteTip: 'kaldırmak için delete tuşuna bas',
      delete: 'Sil',
      preview: 'Görüntüle',
      continue: 'Devam',
    },
    slider: {
      defaultLabel: '{min} ile {max} arasında kaydırıcı',
      defaultRangeStartLabel: 'başlangıç değerini seç',
      defaultRangeEndLabel: 'bitiş değerini seç',
    },
    table: {
      emptyText: 'Veri yok',
      confirmFilter: 'Onayla',
      resetFilter: 'Sıfırla',
      clearFilter: 'Hepsi',
      sumText: 'Toplam',
      selectAllLabel: 'Tüm satırları seç',
      selectRowLabel: 'Bu satırı seç',
      expandRowLabel: 'Bu satırı genişlet',
      collapseRowLabel: 'Bu satırı daralt',
      sortLabel: '{column} sütununa göre sırala',
      filterLabel: '{column} sütununa göre filtrele',
    },
    tag: {
      close: 'Bu etiketi kapat',
    },
    tour: {
      next: 'Sonraki',
      previous: 'Önceki',
      finish: 'Bitir',
      close: 'Bu iletişim kutusunu kapat',
    },
    tree: {
      emptyText: 'Veri yok',
    },
    transfer: {
      noMatch: 'Eşleşen veri bulunamadı',
      noData: 'Veri yok',
      titles: ['Liste 1', 'Liste 2'],
      filterPlaceholder: 'Anahtar kelimeleri gir',
      noCheckedFormat: '{total} adet',
      hasCheckedFormat: '{checked}/{total} seçildi',
    },
    image: {
      error: 'BAŞARISIZ OLDU',
    },
    pageHeader: {
      title: 'Geri',
    },
    popconfirm: {
      confirmButtonText: 'Evet',
      cancelButtonText: 'Hayır',
    },
    qrcode: {
      label: 'QR code', // to be translated
      expired: 'QR code expired', // to be translated
      loading: 'Loading QR code', // to be translated
      scanned: 'QR code scanned', // to be translated
      refresh: 'Refresh', // to be translated
    },
    carousel: {
      leftArrow: 'Karuselin sol oku',
      rightArrow: 'Karuselin sağ oku',
      indicator: 'Karuselde {index}. öğeye geç',
    },
    inputOTP: {
      groupLabel: 'Tek kullanımlık şifre girişi',
      defaultLabel: 'Tek kullanımlık şifrenin {index}. karakterini gir',
    },
  },
}
