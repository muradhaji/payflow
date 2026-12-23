import { ERROR_MESSAGES, SUCCESS_MESSAGES, VALIDATION } from '@payflow/schemas';

export const az = {
  components: {
    home: {
      title: 'Ödənişlərinizi izləyin, büdcənizi nəzarətdə saxlayın',
      description:
        'Nə aldığınızı və neçə aya ödəyəcəyinizi yazın. PayFlow məbləği aylara bölür və növbəti ödənişi göstərir.',
    },
    emptyState: {
      default: {
        title: 'Məlumat yoxdur',
        description: 'Burada göstəriləcək məlumat yoxdur.',
      },
    },
    installments: {
      add: {
        pageTitle: 'Taksit əlavə et',
      },
      edit: {
        pageTitle: 'Taksiti redaktə et',
      },
      details: {
        back: 'Ödənişlərə qayıt',
        leftOf: 'qalıb, ümumi məbləğ {{total}}',
        started: 'Başlama tarixi: {{date}}',
        starts: 'Başlama tarixi: {{date}}',
        notFound: {
          title: 'Taksit tapılmadı',
          description: 'Ola bilsin, silinib.',
        },
      },
    },
    paymentsCard: {
      paid: {
        cardTitle: 'Ödənib',
        empty: {
          title: 'Burada ödəniş yoxdur.',
        },
      },
      unpaid: {
        cardTitle: 'Qalıb',
        empty: {
          title: 'Burada ödəniş yoxdur.',
        },
      },
    },
    dashboard: {
      left: 'Qalan məbləğ',
      paid: '{{paid}} / {{total}} ödənilib',
      year: 'Bütün ödənişlər, {{year}}',
      previousYear: 'Əvvəlki il',
      nextYear: 'Növbəti il',
      cards: {
        overdue: 'Gecikmiş',
        month: 'Bu ay',
        unpaid: 'Qalan',
        paid: 'Ödənmiş',
        all: 'Hamısı',
      },
      due: {
        title: 'İndi ödənilməli',
        empty: 'Bu ay ödəniləcək heç nə qalmayıb.',
        overdue: 'Gecikib: {{date}}',
        date: 'Ödəniş tarixi: {{date}}',
      },
      almostFinished: {
        title: 'Bitməyə az qalıb',
        seeAll: 'Hamısına bax ({{count}})',
        finished: '{{count}} bitmiş',
      },
      byLabel: {
        title: 'Etiketlər üzrə',
        description:
          'Qalan məbləğ. Bir neçə etiketi olan taksit onların hər birində sayılır.',
        note_one: '{{count}} taksit, {{percent}}% ödənilib',
        note_other: '{{count}} taksit, {{percent}}% ödənilib',
      },
      first: {
        title: 'İlk taksitinizi əlavə edin',
        description:
          'Nə aldığınızı, ümumi məbləği və ayların sayını yazın. Nə qədər qaldığını və növbəti ödənişi burada görəcəksiniz.',
      },
    },
    payments: {
      title: 'Ödənişlər',
      tabs: {
        all: 'Hamısı',
        remaining: 'Qalan',
        current: 'Ay üzrə',
        paid: 'Ödənmiş',
      },
      previousMonth: 'Əvvəlki ay',
      nextMonth: 'Növbəti ay',
      total: 'Cəmi',
      progress: '{{paid}}/{{total}} ödənilib',
      more_one: 'Daha {{count}} ödəniş',
      more_other: 'Daha {{count}} ödəniş',
      moreSelected_one: 'Daha {{count}} ödəniş, seçilib',
      moreSelected_other: 'Daha {{count}} ödəniş, seçilib',
      moreSomeSelected_one: 'Daha {{count}} ödəniş, seçilib: {{selected}}',
      moreSomeSelected_other: 'Daha {{count}} ödəniş, seçilib: {{selected}}',
      fewer: 'Daha az göstər',
      finished: 'Bitmiş',
      empty: {
        caughtUp: {
          title: 'Hər şey qaydasındadır',
          description: 'Bu siyahıda ödəniş yoxdur.',
        },
        nothingPaid: {
          title: 'Hələ ödənilmiş ödəniş yoxdur',
          description:
            'İndiyədək heç bir ödəniş ödənilmiş kimi qeyd edilməyib.',
        },
        noMatch: {
          title: 'Uyğun taksit yoxdur',
          description: 'Bu siyahıda seçilmiş etiketləri olan taksit yoxdur.',
        },
        noInstallments: {
          title: 'Hələ taksit yoxdur',
          description: 'Ödənişləri burada görmək üçün ilk taksiti əlavə edin.',
        },
      },
    },
    paymentItem: {
      status: {
        overdue: 'Gecikib',
        dueNow: 'İndi ödənilməli',
      },
      blocked: 'Əvvəlcə bunu ödəyin: {{month}}',
      paidLabel: 'Ödənib: {{date}}',
    },
    labels: {
      title: 'Etiketlər',
      description:
        'Taksitlərinizi qruplaşdırın, məsələn: Ev və ya İş. Bir taksitin bir neçə etiketi ola bilər və ya heç biri olmaya bilər.',
      loadError: 'Etiketləri yükləmək mümkün olmadı.',
      list: {
        title: 'Etiketləriniz',
        count_one: '{{count}} etiket',
        count_other: '{{count}} etiket',
        usedBy_one: '{{count}} taksitdə istifadə olunur',
        usedBy_other: '{{count}} taksitdə istifadə olunur',
        notUsed: 'Hələ istifadə olunmur',
        empty:
          'Hələ etiket yoxdur. Taksitləri qruplaşdırmaq üçün birini yaradın.',
        edit: 'Etiketi redaktə et: {{name}}',
        delete: 'Etiketi sil: {{name}}',
      },
      noLabel: 'Etiketsiz',
      manage: 'Etiketləri idarə et',
      picker: {
        optional: 'istəyə bağlı',
        add: 'Etiket əlavə et',
        search: 'Etiket axtar və ya yarat',
        create: 'Etiket yarat: “{{name}}”',
        remove: 'Etiketi çıxar: {{name}}',
        none: 'Hələ etiket yoxdur.',
        empty: 'Hələ etiket yoxdur. Yaratmaq üçün ad yazın.',
        done: 'Hazırdır',
      },
      form: {
        new: 'Yeni etiket',
        edit: 'Etiketi redaktə et',
        name: {
          label: 'Ad',
          placeholder: 'Məsələn, Ev',
        },
        color: 'Rəng',
        random: 'Təsadüfi',
        randomColor: 'Təsadüfi rəng',
        preview: 'Görünüş',
        sample: 'Etiketin adı',
        create: 'Etiket yarat',
        save: 'Yadda saxla',
      },
      colors: {
        green: 'Yaşıl',
        blue: 'Mavi',
        violet: 'Bənövşəyi',
        pink: 'Çəhrayı',
        red: 'Qırmızı',
        orange: 'Narıncı',
        amber: 'Kəhrəba',
        slate: 'Boz-mavi',
      },
    },
    notFound: {
      title: 'Burada görünəcək heç nə yoxdur',
      description: 'Bu səhifə mövcud deyil və ya köçürülüb.',
      button: 'Ana səhifəyə qayıt',
    },
  },
  forms: {
    auth: {
      headline: 'Hər taksit, aybaay',
    },
    login: {
      title: 'Daxil olun',
      signupPrompt: 'Hesabınız yoxdur?',
      signupLink: 'Qeydiyyatdan keçin',
      sessionExpired:
        'Sessiyanın vaxtı bitib. Zəhmət olmasa, yenidən daxil olun.',
      remember: 'Məni xatırla',
      fields: {
        username: {
          label: 'İstifadəçi adı',
          placeholder: 'İstifadəçi adınızı daxil edin',
        },
        password: {
          label: 'Şifrə',
          placeholder: 'Şifrənizi daxil edin',
        },
      },
      errors: {
        form: {
          [ERROR_MESSAGES.AUTH.USERNAME_REQUIRED]: 'İstifadəçi adı mütləqdir.',
          [ERROR_MESSAGES.AUTH.USERNAME_MIN_LENGTH]:
            'Ən azı 6 simvol olmalıdır.',
          [ERROR_MESSAGES.AUTH.USERNAME_MAX_LENGTH]:
            'Ən çoxu 20 simvol olmalıdır.',
          [ERROR_MESSAGES.AUTH.USERNAME_INVALID]:
            'Yalnız kiçik hərflər və rəqəmlərdən ibarət ola bilər.',

          [ERROR_MESSAGES.AUTH.PASSWORD_REQUIRED]: 'Şifrə mütləqdir.',
          [ERROR_MESSAGES.AUTH.PASSWORD_MIN_LENGTH]:
            'Ən azı 8 simvol olmalıdır.',
          [ERROR_MESSAGES.AUTH.PASSWORD_MAX_LENGTH]:
            'Ən çoxu 20 simvol olmalıdır.',
          [ERROR_MESSAGES.AUTH.PASSWORD_INVALID]:
            'Ən azı bir hərf və bir rəqəm olmalıdır, boşluq ola bilməz.',
        },
      },
    },
    signup: {
      title: 'Qeydiyyat',
      loginPrompt: 'Artıq hesabınız var?',
      loginLink: 'Daxil olun',
      fields: {
        username: {
          label: 'İstifadəçi adı',
          placeholder: 'İstifadəçi adınızı daxil edin',
        },
        password: {
          label: 'Şifrə',
          placeholder: 'Şifrənizi daxil edin',
        },
        confirmPassword: {
          label: 'Şifrə təsdiqi',
          placeholder: 'Şifrənizi təsdiqləyin',
        },
      },
      errors: {
        form: {
          [ERROR_MESSAGES.AUTH.USERNAME_REQUIRED]: 'İstifadəçi adı mütləqdir.',
          [ERROR_MESSAGES.AUTH.USERNAME_MIN_LENGTH]:
            'Ən azı 6 simvol olmalıdır.',
          [ERROR_MESSAGES.AUTH.USERNAME_MAX_LENGTH]:
            'Ən çoxu 20 simvol olmalıdır.',
          [ERROR_MESSAGES.AUTH.USERNAME_INVALID]:
            'Yalnız kiçik hərflər və rəqəmlərdən ibarət ola bilər.',

          [ERROR_MESSAGES.AUTH.PASSWORD_REQUIRED]: 'Şifrə mütləqdir.',
          [ERROR_MESSAGES.AUTH.PASSWORD_MIN_LENGTH]:
            'Ən azı 8 simvol olmalıdır.',
          [ERROR_MESSAGES.AUTH.PASSWORD_MAX_LENGTH]:
            'Ən çoxu 20 simvol olmalıdır.',
          [ERROR_MESSAGES.AUTH.PASSWORD_INVALID]:
            'Ən azı bir hərf və bir rəqəm olmalıdır, boşluq ola bilməz.',

          [ERROR_MESSAGES.AUTH.CONFIRM_PASSWORD_REQUIRED]:
            'Təsdiq şifrəsi mütləqdir.',
          [ERROR_MESSAGES.AUTH.CONFIRM_PASSWORD_MATCH]:
            'Şifrələr uyğun gəlmir.',
        },
      },
    },
    installment: {
      wrongSum:
        'Aylıq ödənişlərin cəmi {{sum}}, ümumi məbləğ isə {{amount}} təşkil edir.',
      locked: 'Ödənilmiş ayları və ilk ödənişin tarixini dəyişmək olmaz.',
      fields: {
        title: {
          label: 'Başlıq',
          placeholder: 'Başlığı daxil edin',
        },
        amount: {
          label: 'Ümumi məbləğ',
          placeholder: 'Ümumi məbləği daxil edin',
        },
        startDate: {
          label: 'İlk ödəniş',
          placeholder: 'Başlama tarixini seçin',
        },
        monthCount: {
          label: 'Ayların sayı',
          placeholder: 'Ayların sayını daxil edin',
        },
        monthlyPayments: {
          label: 'Aylıq ödənişlər',
          empty: {
            title: 'Aylıq ödənişlər forma doldurulduqdan sonra görsənəcək.',
          },
          date: {
            label: 'Ödəniş {{number}}, tarix',
          },
          amount: {
            label: 'Ödəniş {{number}}, məbləğ',
            placeholder: 'Məbləği daxil edin',
          },
        },
      },
      errors: {
        form: {
          [ERROR_MESSAGES.INSTALLMENT.TITLE_REQUIRED]: 'Başlıq mütləqdir.',
          [ERROR_MESSAGES.INSTALLMENT.TITLE_STRING]:
            'Başlıq mətn tipində olmalıdır.',
          [ERROR_MESSAGES.INSTALLMENT.TITLE_MIN_LENGTH]:
            `Ən azı ${VALIDATION.INSTALLMENT.TITLE_MIN_LENGTH} simvol olmalıdır.`,
          [ERROR_MESSAGES.INSTALLMENT.TITLE_MAX_LENGTH]:
            `Ən çox ${VALIDATION.INSTALLMENT.TITLE_MAX_LENGTH} simvol olmalıdır.`,

          [ERROR_MESSAGES.INSTALLMENT.AMOUNT_REQUIRED]: 'Məbləğ mütləqdir.',
          [ERROR_MESSAGES.INSTALLMENT.AMOUNT_NUMBER]:
            'Məbləğ ədəd tipində olmalıdır.',
          [ERROR_MESSAGES.INSTALLMENT.AMOUNT_POSITIVE]:
            `Məbləğ müsbət olmalıdır.`,
          [ERROR_MESSAGES.INSTALLMENT.AMOUNT_DECIMALS]:
            'Məbləğdə ən çox 2 onluq rəqəm ola bilər.',

          [ERROR_MESSAGES.INSTALLMENT.START_DATE_REQUIRED]:
            'Başlama tarixi mütləqdir.',
          [ERROR_MESSAGES.INSTALLMENT.START_DATE_STRING]:
            'Başlama tarixi mətn tipində olmalıdır.',
          [ERROR_MESSAGES.INSTALLMENT.START_DATE_INVALID]:
            'Başlama tarixi formatı yanlışdır.',

          [ERROR_MESSAGES.INSTALLMENT.MONTH_COUNT_REQUIRED]:
            'Ayların sayı mütləqdir.',
          [ERROR_MESSAGES.INSTALLMENT.MONTH_COUNT_NUMBER]:
            'Ayların sayı ədəd tipində olmalıdır.',
          [ERROR_MESSAGES.INSTALLMENT.MONTH_COUNT_MIN]:
            'Ən azı {{count}} ay tələb olunur.',
          [ERROR_MESSAGES.INSTALLMENT.MONTH_COUNT_INTEGER]:
            'Ayların sayı tam ədəd olmalıdır.',

          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENTS_REQUIRED]:
            'Aylıq ödənişlər mütləqdir.',
          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENTS_ARRAY]:
            'Aylıq ödənişlər siyahı tipində olmalıdır.',
          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENTS_COUNT_MISMATCH]:
            'Aylıq ödənişlərin sayı ayların sayına bərabər olmalıdır.',
          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENTS_TOTAL_MISMATCH]:
            'Aylıq ödənişlərin cəmi ({{sum}}) ümumi məbləğə ({{amount}}) bərabər olmalıdır.',

          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENT_DATE_REQUIRED]:
            'Ödəniş tarixi mütləqdir.',
          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENT_DATE_STRING]:
            'Ödəniş tarixi mətn tipində olmalıdır.',
          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENT_DATE_INVALID]:
            'Ödəniş tarixi formatı yanlışdır.',

          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENT_AMOUNT_REQUIRED]:
            'Ödəniş məbləği mütləqdir.',
          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENT_AMOUNT_NUMBER]:
            'Ödəniş məbləği ədəd tipində olmalıdır.',
          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENT_AMOUNT_POSITIVE]:
            `Ödəniş məbləği müsbət olmalıdır.`,
          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENT_AMOUNT_DECIMALS]:
            'Ödəniş məbləğində ən çox 2 onluq rəqəm ola bilər.',
          [ERROR_MESSAGES.INSTALLMENT.MONTHLY_PAYMENT_INVALID]:
            'Ödəniş məlumatı yanlışdır.',
        },
      },
    },
  },
  nav: {
    main: 'Əsas menyu',
    home: 'PayFlow, ana səhifə',
    dashboard: 'İcmal',
    payments: 'Ödənişlər',
    add: 'Əlavə et',
    addInstallment: 'Taksit əlavə et',
    account: 'Hesab',
    menu: 'Menyu',
    login: 'Daxil ol',
    signup: 'Qeydiyyatdan keç',
  },
  accountMenu: {
    language: 'Dil',
    currency: 'Valyuta',
    theme: 'Tema',
    themes: {
      auto: 'Avto',
      light: 'Açıq',
      dark: 'Tünd',
    },
    logout: 'Çıxış et',
    logoutAll: 'Bütün cihazlarda çıxış et',
    deleteAccount: 'Hesabı sil',
    close: 'Bağla',
  },
  buttons: {
    login: {
      label: 'Daxil ol',
    },
    signup: {
      label: 'Hesab yarat',
    },
    getStarted: {
      label: 'İndi başla',
    },
    otherProjects: {
      label: 'Digər layihələrə bax',
    },
    installment: {
      add: {
        label: 'Əlavə et',
      },
      save: {
        label: 'Yadda saxla',
      },
      cancel: {
        label: 'Ləğv et',
      },
      edit: {
        label: 'Redaktə et',
      },
      delete: {
        label: 'Sil',
      },
    },
    markPaid: {
      label: 'Ödənildi',
      tooltip: 'Ödənilmiş kimi qeyd etmək üçün ödənişləri seçin',
    },
    markUnpaid: {
      label: 'Ödənilmədi',
      tooltip: 'Ödənilməmiş kimi qeyd etmək üçün ödənişləri seçin',
    },
    selectAll: {
      label: 'Hamısını seç',
      clear: 'Təmizlə',
      tooltip: 'Bütün ödənişləri seçin',
    },
  },
  tooltips: {
    monthSelector: 'Ödənişləri görmək üçün ay və ili seçin.',
  },
  notifications: {
    api: {
      label: {
        add: {
          success: 'Etiket yaradıldı.',
        },
        edit: {
          success: 'Etiket yadda saxlanıldı.',
        },
        save: {
          error: 'Etiketi yadda saxlamaq mümkün olmadı.',
        },
        delete: {
          success: 'Etiket silindi.',
          error: 'Etiketi silmək mümkün olmadı.',
        },
      },
      currency: {
        success: 'Valyuta dəyişdirildi: {{currency}}.',
        error: 'Valyutanı dəyişmək mümkün olmadı.',
      },
      undo: {
        label: 'Geri qaytar',
        success: 'Geri qaytarıldı.',
      },
      markPaid: {
        success_one: '{{count}} ödəniş ödənilmiş kimi qeyd edildi.',
        success_other: '{{count}} ödəniş ödənilmiş kimi qeyd edildi.',
        error: 'Ödənişləri ödənilmiş kimi qeyd etmək mümkün olmadı.',
      },
      markUnpaid: {
        success_one: '{{count}} ödəniş ödənilməmiş kimi qeyd edildi.',
        success_other: '{{count}} ödəniş ödənilməmiş kimi qeyd edildi.',
        error: 'Ödənişləri ödənilməmiş kimi qeyd etmək mümkün olmadı.',
      },
      installment: {
        add: {
          success: 'Taksit əlavə edildi.',
          error: 'Taksiti əlavə etmək mümkün olmadı.',
        },
        edit: {
          success: 'Taksit yadda saxlanıldı.',
          error: 'Taksiti yadda saxlamaq mümkün olmadı.',
        },
        delete: {
          success: 'Taksit silindi.',
          error: 'Taksiti silmək mümkün olmadı.',
        },
      },
    },
  },
  modals: {
    label: {
      delete: {
        title: 'Etiket silinsin: {{name}}?',
        used_one:
          '{{count}} taksitdə istifadə olunur. Taksit olduğu kimi qalır, ondan yalnız bu etiket silinir.',
        used_other:
          '{{count}} taksitdə istifadə olunur. Taksitlər olduğu kimi qalır, onlardan yalnız bu etiket silinir.',
        notUsed: 'Heç bir taksitdə istifadə olunmur.',
      },
    },
    currency: {
      title: 'Valyuta dəyişdirilsin: {{currency}}?',
      message:
        'Yalnız işarə dəyişir, məbləğlər çevrilmir: {{from}} əvəzinə {{to}} görünəcək.',
      cancel: 'Ləğv et',
      confirm: 'Dəyiş',
    },
    installment: {
      delete: {
        title: '{{title}} silinsin?',
        message:
          'Taksit bütün aylıq ödənişləri ilə birlikdə silinəcək. Bunu geri qaytarmaq mümkün deyil.',
        cancel: 'Ləğv et',
        confirm: 'Sil',
      },
    },
    auth: {
      delete: {
        title: 'Hesab silinsin?',
        message:
          'Hesabınız və bütün taksitləriniz silinəcək. Bunu geri qaytarmaq mümkün deyil.',
        cancel: 'Ləğv et',
        confirm: 'Sil',
      },
    },
  },
  apiErrorMessages: {
    [ERROR_MESSAGES.AUTH.USERNAME_REQUIRED]: 'İstifadəçi adı mütləqdir.',
    [ERROR_MESSAGES.AUTH.USERNAME_MIN_LENGTH]:
      'İstifadəçi adı ən azı 6 simvol olmalıdır.',
    [ERROR_MESSAGES.AUTH.USERNAME_MAX_LENGTH]:
      'İstifadəçi adı ən çoxu 20 simvol olmalıdır.',
    [ERROR_MESSAGES.AUTH.USERNAME_INVALID]:
      'İstifadəçi adı yalnız kiçik hərflər və rəqəmlərdən ibarət ola bilər.',
    [ERROR_MESSAGES.AUTH.USERNAME_EXISTS]: 'Bu istifadəçi adı artıq mövcuddur.',

    [ERROR_MESSAGES.AUTH.PASSWORD_REQUIRED]: 'Şifrə mütləqdir.',
    [ERROR_MESSAGES.AUTH.PASSWORD_MIN_LENGTH]:
      'Şifrə ən azı 8 simvol olmalıdır.',
    [ERROR_MESSAGES.AUTH.PASSWORD_MAX_LENGTH]:
      'Şifrə ən çoxu 20 simvol olmalıdır.',
    [ERROR_MESSAGES.AUTH.PASSWORD_INVALID]:
      'Şifrədə ən azı bir hərf və bir rəqəm olmalıdır, boşluq ola bilməz.',
    [ERROR_MESSAGES.AUTH.PASSWORD_INCORRECT]: 'Şifrə düzgün deyil.',
    [ERROR_MESSAGES.AUTH.INVALID_CREDENTIALS]:
      'İstifadəçi adı və ya şifrə yanlışdır.',

    [ERROR_MESSAGES.AUTH.TOKEN_NOT_PROVIDED]:
      'Doğrulama tokeni təmin edilməyib.',
    [ERROR_MESSAGES.AUTH.TOKEN_INVALID]: 'Doğrulama tokeni yanlışdır.',
    [ERROR_MESSAGES.AUTH.REFRESH_TOKEN_INVALID]:
      'Sessiyanın vaxtı bitib. Zəhmət olmasa, yenidən daxil olun.',
    [ERROR_MESSAGES.AUTH.CURRENCY_INVALID]: 'Bu valyuta dəstəklənmir.',
    [ERROR_MESSAGES.AUTH.REMEMBER_INVALID]:
      '"Məni xatırla" yalnız açıq və ya bağlı ola bilər.',

    [ERROR_MESSAGES.AUTH.USER_NOT_FOUND]: 'İstifadəçi tapılmadı.',

    [ERROR_MESSAGES.TOO_MANY_REQUESTS]:
      'Çox sayda cəhd edildi. Bir neçə dəqiqədən sonra yenidən cəhd edin.',
    [ERROR_MESSAGES.ORIGIN_NOT_ALLOWED]:
      'Bu sorğu icazə verilməyən saytdan göndərilib.',

    [ERROR_MESSAGES.INSTALLMENT.UPDATE_PAYMENTS_ARRAY]:
      'Ən azı bir ödəniş seçin.',
    [ERROR_MESSAGES.INSTALLMENT.PAID_REQUIRED]: 'Ödəniş statusu mütləqdir.',
    [ERROR_MESSAGES.INSTALLMENT.PAID_BOOLEAN]:
      'Ödəniş statusu doğru və ya yanlış olmalıdır.',
    [ERROR_MESSAGES.INSTALLMENT.PAYMENT_ITEM_INVALID]:
      'Seçilmiş ödənişlərdən biri yanlışdır.',
    [ERROR_MESSAGES.INSTALLMENT.PAYMENT_NOT_FOUND]:
      'Seçilmiş ödənişlərdən bəziləri artıq mövcud deyil. Səhifəni yeniləyib yenidən cəhd edin.',
    [ERROR_MESSAGES.INSTALLMENT.PAYMENTS_NOT_IN_ORDER]:
      'Ödənişlər yalnız ay ardıcıllığı ilə ödənilmiş və ya ödənilməmiş kimi qeyd edilə bilər.',
    [ERROR_MESSAGES.INSTALLMENT.PAID_PAYMENT_LOCKED]:
      'Ödənilmiş ödənişlər dəyişdirilə bilməz.',
    [ERROR_MESSAGES.INSTALLMENT.INSTALLMENT_CHANGED]:
      'Bu taksit başqa yerdə dəyişdirilib. Səhifəni yeniləyib yenidən cəhd edin.',

    [ERROR_MESSAGES.LABEL.LABEL_NAME_REQUIRED]: 'Ad daxil edin.',
    [ERROR_MESSAGES.LABEL.LABEL_NAME_MAX_LENGTH]:
      `Ən çox ${VALIDATION.LABEL.NAME_MAX_LENGTH} simvol istifadə edin.`,
    [ERROR_MESSAGES.LABEL.LABEL_EXISTS]: 'Bu adda etiket artıq var.',
    [ERROR_MESSAGES.LABEL.LABEL_NOT_FOUND]:
      'Bu etiket artıq mövcud deyil. Səhifəni yeniləyib yenidən cəhd edin.',

    [ERROR_MESSAGES.UNKNOWN]:
      'Naməlum bir xəta baş verdi. Daha sonra yenidən cəhd edin.',
  },

  apiSuccessMessages: {
    [SUCCESS_MESSAGES.AUTH.USER_DELETED]: 'İstifadəçi uğurla silindi.',

    [SUCCESS_MESSAGES.COMMON]: 'Əməliyyat uğurla tamamlandı.',
  },
};
