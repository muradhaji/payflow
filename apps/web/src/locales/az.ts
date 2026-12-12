import { ERROR_MESSAGES, SUCCESS_MESSAGES, VALIDATION } from '@payflow/schemas';

export const az = {
  components: {
    home: {
      intro: {
        title: 'Ödənişlərinizi İzləyin, <1 /> Büdcənizi Tam Nəzarətdə Saxlayın',
        description:
          'PayFlow şəxsi ödənişlərinizi izləmək üçün sadə və effektiv bir platformadır. <1 /> Ödənişlərinizi asanlıqla qeyd edin, indiyə qədər etdiyiniz ödənişləri izləyin və qalan məbləğləri daim nəzarətdə saxlayın.',
      },
    },
    emptyState: {
      default: {
        title: 'Məlumat yoxdur',
        description: 'Burada göstəriləcək məlumat yoxdur.',
      },
    },
    installments: {
      all: {
        pageTitle: 'Bütün taksitlər',
        empty: {
          title: 'Hələ taksit yoxdur',
          description: 'Ödənişləri burada görmək üçün ilk taksiti əlavə edin.',
        },
      },
      add: {
        pageTitle: 'Taksit əlavə et',
      },
      edit: {
        pageTitle: 'Taksiti redaktə et',
      },
      card: {
        badge: {
          paid: 'Ödənib',
          active: 'Aktiv',
        },
      },
      details: {
        pageTitle: 'Taksit təfərrüatları',
        label: {
          amount: 'Məbləğ',
          startDate: 'Başlama tarixi',
          createdAt: 'Yaradılıb',
          updatedAt: 'Yenilənib',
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
    filters: {
      pageTitle: 'İcmal',
      cards: {
        overdue: 'GECİKMİŞ',
        current: 'BU AY',
        remaining: 'QALAN',
        paid: 'ÖDƏNMİŞ',
        all: 'HAMISI',
      },
      overdue: {
        pageTitle: 'Gecikmiş ödənişlər',
        totalLabel: 'ÜMUMİ MƏBLƏĞ',
        empty: {
          title: 'Gecikmiş ödəniş yoxdur',
          description: 'Əvvəlki aylara aid ödənilməmiş ödəniş yoxdur.',
        },
      },
      current: {
        pageTitle: 'Bu ayın ödənişləri',
        totalLabel: 'ÜMUMİ MƏBLƏĞ ({{month}})',
        empty: {
          title: 'Hamısı tamamlandı!',
          description: 'Seçilmiş ay üçün ödənilməmiş ödəniş yoxdur.',
        },
      },
      remaining: {
        pageTitle: 'Qalan ödənişlər',
        totalLabel: 'ÜMUMİ MƏBLƏĞ',
        empty: {
          title: 'Qalıq ödəniş yoxdur',
          description: 'Bütün ödənişlər ödənilmiş kimi qeyd edilib.',
        },
      },
      paid: {
        pageTitle: 'Ödənmiş ödənişlər',
        totalLabel: 'ÜMUMİ MƏBLƏĞ',
        empty: {
          title: 'Hələ ödənilmiş ödəniş yoxdur',
          description:
            'İndiyədək heç bir ödəniş ödənilmiş kimi qeyd edilməyib.',
        },
      },
    },
    filteredPaymentsTable: {
      accordionLabel: 'ÖDƏNİŞLƏRƏ BAX',
    },
    paymentItem: {
      paidLabel: 'Ödənib: {{date}}',
    },
    statsCard: {
      totalLabel: 'CƏMİ:',
      paid: 'ÖDƏNMİŞ',
      remaining: 'QALAN',
    },
    monthlyStats: {
      empty: {
        description: '{{year}} ilində ödəniş yoxdur.',
      },
    },
    notFound: {
      title: 'Burada görünəcək heç nə yoxdur',
      description:
        'Açmağa çalışdığınız səhifə mövcud deyil. <1 /> Ünvanı səhv daxil etmiş ola bilərsiniz və ya səhifə başqa ünvana köçürülüb.',
      button: 'Məni ana səhifəyə qaytar',
    },
  },
  forms: {
    login: {
      title: '<1>Pay</1><2>Flow</2>-a daxil olun',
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
      title: '<1>Pay</1><2>Flow</2> üçün qeydiyyat',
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
      fields: {
        title: {
          label: 'Başlıq',
          placeholder: 'Başlığı daxil edin',
        },
        amount: {
          label: 'Məbləğ',
          placeholder: 'Ümumi məbləği daxil edin',
        },
        startDate: {
          label: 'Başlama tarixi',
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
            placeholder: 'Tarix seçin',
          },
          amount: {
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
      label: 'Qeydiyyatdan keç',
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
        tooltip: 'Yeni taksit əlavə et',
      },
      save: {
        label: 'Yadda saxla',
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
      tooltip: 'Bütün ödənişləri seçin',
    },
    confirm: {
      label: 'Təsdiqlə',
    },
    cancel: {
      label: 'Ləğv et',
    },
  },
  breadcrumbs: {
    payments: 'Ödənişlər',
    filterOverdue: 'Gecikmiş',
    filterCurrent: 'Bu ay',
    filterPaid: 'Ödənmiş',
    filterRemaining: 'Qalan',
    allPayments: 'Hamısı',
    details: 'Təfərrüatlar',
    addPayment: 'Əlavə et',
    editPayment: 'Redaktə et',
  },
  tooltips: {
    details: 'Təfərrüatlar',
    monthSelector: 'Ödənişləri görmək üçün ay və ili seçin.',
    selectAll: 'Hamısını seç',
  },
  notifications: {
    api: {
      currency: {
        success: 'Valyuta dəyişdirildi: {{currency}}.',
        error: 'Valyutanı dəyişmək mümkün olmadı.',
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
    currency: {
      title: 'Valyuta dəyişdirilsin: {{currency}}?',
      message:
        'Yalnız işarə dəyişir, məbləğlər çevrilmir: {{from}} əvəzinə {{to}} görünəcək.',
      cancel: 'Ləğv et',
      confirm: 'Dəyiş',
    },
    installment: {
      delete: {
        title: 'Taksiti sil',
        message:
          'Taksit bütün aylıq ödənişləri ilə birlikdə silinəcək. Bunu geri qaytarmaq mümkün deyil.',
      },
    },
    auth: {
      delete: {
        title: 'Hesabı sil',
        message:
          'Hesabınızı silmək bütün məlumatlarınızı daimi olaraq siləcək! <1/> Hesabınızı silmək üçün şifrənizi təsdiqləməlisiniz.',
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

    [ERROR_MESSAGES.UNKNOWN]:
      'Naməlum bir xəta baş verdi. Daha sonra yenidən cəhd edin.',
  },

  apiSuccessMessages: {
    [SUCCESS_MESSAGES.AUTH.USER_DELETED]: 'İstifadəçi uğurla silindi.',

    [SUCCESS_MESSAGES.COMMON]: 'Əməliyyat uğurla tamamlandı.',
  },
};
