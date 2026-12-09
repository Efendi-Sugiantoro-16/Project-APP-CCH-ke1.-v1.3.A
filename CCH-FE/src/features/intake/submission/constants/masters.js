// Master Data Resmi CCH Pos Indonesia (cch_jenis_pengaduan, cch_jenis_layanan, cch_kantor)
// Dihasilkan dan diselaraskan 100% konsisten dengan CCH Baru

export const COMPLAINT_TYPE_MASTER = [
  {
    "code": "10",
    "label": "10 - KETERLAMBATAN"
  },
  {
    "code": "11",
    "label": "11 - KEHILANGAN"
  },
  {
    "code": "12",
    "label": "12 - BELUM TERIMA (ANTAR ULANG )"
  },
  {
    "code": "13",
    "label": "13 - KIRIMAN TIDAK UTUH"
  },
  {
    "code": "14",
    "label": "14 - SALAH SERAH"
  },
  {
    "code": "15",
    "label": "15 - PERMINTAAN BERITA ACARA"
  },
  {
    "code": "16",
    "label": "16 - SALAH UPDATE STATUS"
  },
  {
    "code": "17",
    "label": "17 - PENGEMBALIAN/RETUR"
  },
  {
    "code": "18",
    "label": "18 - SALAH SALUR"
  },
  {
    "code": "19",
    "label": "19 - SALAH TEMPEL RESI"
  },
  {
    "code": "20",
    "label": "20 - VA & QRIS TDK VALID, PEMBAYARAN TDK DITERIMA"
  },
  {
    "code": "21",
    "label": "21 - SELISIH ONGKIR / SELISIH BERAT"
  },
  {
    "code": "22",
    "label": "22 - SALAH ENTRI KODE BOOKING"
  },
  {
    "code": "23",
    "label": "23 - INFORMASI KIRIMAN"
  },
  {
    "code": "24",
    "label": "24 - PRA COLLECTING ( PICK UP )"
  },
  {
    "code": "25",
    "label": "25 - PERMINTAAN PENGAMBILAN KIRIMAN"
  },
  {
    "code": "26",
    "label": "26 - BELUM TERIMA (STATUS DELIVERED)"
  },
  {
    "code": "27",
    "label": "27 - GAGAL ANTAR (KIRIMAN BELUM DIANTAR)"
  },
  {
    "code": "28",
    "label": "28 - KIRIMAN PDRI BELUM DILUNASI"
  },
  {
    "code": "29",
    "label": "29 - PELAYANAN KANTORPOS"
  },
  {
    "code": "30",
    "label": "30 - POSPAY-KENDALA TRANSAKSI"
  },
  {
    "code": "31",
    "label": "31 - TUNTUTAN GANTI RUGI"
  },
  {
    "code": "32",
    "label": "32 - POSPAY-KENDALA USER"
  },
  {
    "code": "33",
    "label": "33 - BERAS RUSAK"
  },
  {
    "code": "34",
    "label": "34 - BERAT BERAS KURANG"
  },
  {
    "code": "35",
    "label": "35 - PBP (PENERIMA BANTUAN PANGAN) TIDAK MENERIMA"
  },
  {
    "code": "36",
    "label": "36 - LAINNYA"
  },
  {
    "code": "37",
    "label": "37 - KEMASAN RUSAK"
  },
  {
    "code": "38",
    "label": "38 - AYAM RUSAK"
  },
  {
    "code": "39",
    "label": "39 - TELUR RUSAK"
  },
  {
    "code": "40",
    "label": "40 - PBS (PENERIMA BANTUAN STUNTING) TIDAK TERIMA"
  },
  {
    "code": "41",
    "label": "41 - PERMINTAAN RESI POSPAY"
  },
  {
    "code": "42",
    "label": "42 - REEKSPOR"
  },
  {
    "code": "43",
    "label": "43 - RENEWAL BILING"
  },
  {
    "code": "44",
    "label": "44 - KEBERATAN PAJAK"
  },
  {
    "code": "45",
    "label": "45 - PEMBETULAN PAJAK"
  },
  {
    "code": "46",
    "label": "46 - LARTAS/SPBL"
  },
  {
    "code": "47",
    "label": "47 - BARANG PINDAHAN"
  },
  {
    "code": "48",
    "label": "48 - NPD"
  },
  {
    "code": "49",
    "label": "49 - PIB/PIBK"
  },
  {
    "code": "50",
    "label": "50 - INQUIRY EMS (E)"
  },
  {
    "code": "51",
    "label": "51 - INQUIRY PARCEL (C)"
  },
  {
    "code": "52",
    "label": "52 - INQUIRY LETTER (LP, LX, R dan U)"
  }
];

export const SHIPPING_SERVICE_MASTER = [
  {
    "code": "100",
    "label": "100 - STANDAR"
  },
  {
    "code": "110",
    "label": "110 - STANDAR LN"
  },
  {
    "code": "1Q9",
    "label": "1Q9 - POS INSTANT"
  },
  {
    "code": "210",
    "label": "210 - SURAT KILAT KHUSUS"
  },
  {
    "code": "230",
    "label": "230 - PP BIASA DN"
  },
  {
    "code": "240",
    "label": "240 - PAKET KILAT KHUSUS"
  },
  {
    "code": "310",
    "label": "310 - EXPRESS MAIL SERVICES"
  },
  {
    "code": "320",
    "label": "320 - SURAT R LN"
  },
  {
    "code": "331",
    "label": "331 - PAKET BIASA INTERNASIONAL"
  },
  {
    "code": "332",
    "label": "332 - PAKET CEPAT INTERNASIONAL"
  },
  {
    "code": "400",
    "label": "400 - POS EXPRESS"
  },
  {
    "code": "451",
    "label": "451 - REMITTANCE SERVICES"
  },
  {
    "code": "520",
    "label": "520 - KORPORAT PRIORITAS"
  },
  {
    "code": "BNS",
    "label": "BNS - PROJECT BERAS CBP BULOG"
  },
  {
    "code": "COD",
    "label": "COD - CASH ON DELIVERY"
  },
  {
    "code": "EC3",
    "label": "EC3 - POS MARKETPLACE REGULAR"
  },
  {
    "code": "EC4",
    "label": "EC4 - POS MARKETPLACE SAME DAY"
  },
  {
    "code": "EC5",
    "label": "EC5 - POS MARKETPLACE NEXT DAY"
  },
  {
    "code": "EC6",
    "label": "EC6 - POS MARKETPLACE KARGO"
  },
  {
    "code": "ETL",
    "label": "ETL - E-TILANG"
  },
  {
    "code": "IDF",
    "label": "IDF - PROJECT STUNTING IDFOOD"
  },
  {
    "code": "LA1",
    "label": "LA1 - E-PACKET INCOMING"
  },
  {
    "code": "LKH",
    "label": "LKH - LAYANAN KARGO HAJI"
  },
  {
    "code": "LP1",
    "label": "LP1 - E-PACKET OUTGOING"
  },
  {
    "code": "NSA",
    "label": "NSA - NEW SUPER APP"
  },
  {
    "code": "PEX",
    "label": "PEX - POS EKSPOR"
  },
  {
    "code": "PGM",
    "label": "PGM - POSPAY"
  },
  {
    "code": "PJO",
    "label": "PJO - PAKET JUMBO"
  },
  {
    "code": "PPM",
    "label": "PPM - POSPAY MOBILE"
  },
  {
    "code": "PSR",
    "label": "PSR - PASPOR"
  },
  {
    "code": "TXL",
    "label": "TXL - TRANSAKSI LOKET"
  }
];

export const OFFICE_MASTER = [
  {
    "code": "10000",
    "name": "Jakarta Centrum",
    "abbreviation": "Jkp",
    "regional": "10004",
    "label": "10000 - Jakarta Centrum"
  },
  {
    "code": "10003",
    "name": "Slpk Jakartapusat",
    "abbreviation": "SlpkJkp",
    "regional": "10004",
    "label": "10003 - Slpk Jakartapusat"
  },
  {
    "code": "10006",
    "name": "Jakartapusatdc",
    "abbreviation": "JkpDc",
    "regional": "10004",
    "label": "10006 - Jakartapusatdc"
  },
  {
    "code": "10200",
    "name": "Jakarta Admail",
    "abbreviation": "JktAd",
    "regional": "10004",
    "label": "10200 - Jakarta Admail"
  },
  {
    "code": "10900",
    "name": "Ipc Jakarta Oe Impor - Tps",
    "abbreviation": "IpcJkt",
    "regional": "10004",
    "label": "10900 - Ipc Jakarta Oe Impor - Tps"
  },
  {
    "code": "10900K",
    "name": "Ipcj Inquiry Parcel-C",
    "abbreviation": "IPCJIP",
    "regional": "10004",
    "label": "10900K - Ipcj Inquiry Parcel-C"
  },
  {
    "code": "10900L",
    "name": "Ipcj Inquiry Letter- Lp-Lx-R-U",
    "abbreviation": "IPCJIL",
    "regional": "10004",
    "label": "10900L - Ipcj Inquiry Letter- Lp-Lx-R-U"
  },
  {
    "code": "11000",
    "name": "Jakarta Oceania",
    "abbreviation": "Jkb",
    "regional": "10004",
    "label": "11000 - Jakarta Oceania"
  },
  {
    "code": "12000",
    "name": "Jakarta Flora",
    "abbreviation": "Jks",
    "regional": "10004",
    "label": "12000 - Jakarta Flora"
  },
  {
    "code": "13000",
    "name": "Jakarta Premier",
    "abbreviation": "Jat",
    "regional": "10004",
    "label": "13000 - Jakarta Premier"
  },
  {
    "code": "13400",
    "name": "Spp Jakartatimur",
    "abbreviation": "SppJat",
    "regional": "10004",
    "label": "13400 - Spp Jakartatimur"
  },
  {
    "code": "14000",
    "name": "Jakartautara",
    "abbreviation": "Jku",
    "regional": "10004",
    "label": "14000 - Jakartautara"
  },
  {
    "code": "15000",
    "name": "Tangerang",
    "abbreviation": "Tng",
    "regional": "10004",
    "label": "15000 - Tangerang"
  },
  {
    "code": "15400",
    "name": "Tangerangselatan",
    "abbreviation": "Tnsl",
    "regional": "10004",
    "label": "15400 - Tangerangselatan"
  },
  {
    "code": "16000",
    "name": "Bogor",
    "abbreviation": "Boo",
    "regional": "10004",
    "label": "16000 - Bogor"
  },
  {
    "code": "16400",
    "name": "Depok",
    "abbreviation": "Dp",
    "regional": "10004",
    "label": "16400 - Depok"
  },
  {
    "code": "16900",
    "name": "Cibinong",
    "abbreviation": "Cbi",
    "regional": "10004",
    "label": "16900 - Cibinong"
  },
  {
    "code": "17000",
    "name": "Bekasi",
    "abbreviation": "Bks",
    "regional": "10004",
    "label": "17000 - Bekasi"
  },
  {
    "code": "17500",
    "name": "Cikarang",
    "abbreviation": "Ckr",
    "regional": "10004",
    "label": "17500 - Cikarang"
  },
  {
    "code": "17900",
    "name": "Pdctambun",
    "abbreviation": "Pdctb",
    "regional": "10004",
    "label": "17900 - Pdctambun"
  },
  {
    "code": "18000",
    "name": "Jakartatanjungpriuk",
    "abbreviation": "Ktpl",
    "regional": "10004",
    "label": "18000 - Jakartatanjungpriuk"
  },
  {
    "code": "19400",
    "name": "Jakartasoekarnohatta",
    "abbreviation": "Ktsh",
    "regional": "10004",
    "label": "19400 - Jakartasoekarnohatta"
  },
  {
    "code": "42100",
    "name": "Serang",
    "abbreviation": "Sg",
    "regional": "10004",
    "label": "42100 - Serang"
  },
  {
    "code": "42200",
    "name": "Pandeglang",
    "abbreviation": "Pdg",
    "regional": "10004",
    "label": "42200 - Pandeglang"
  },
  {
    "code": "42300",
    "name": "Rangkasbitung",
    "abbreviation": "Rk",
    "regional": "10004",
    "label": "42300 - Rangkasbitung"
  },
  {
    "code": "42400",
    "name": "Cilegon",
    "abbreviation": "Clg",
    "regional": "10004",
    "label": "42400 - Cilegon"
  },
  {
    "code": "10005EB",
    "name": "Helpdesk Enterprise Business",
    "abbreviation": "HEB",
    "regional": "10005",
    "label": "10005EB - Helpdesk Enterprise Business"
  },
  {
    "code": "10005IP",
    "name": "International Post Service",
    "abbreviation": "IPS",
    "regional": "10005",
    "label": "10005IP - International Post Service"
  },
  {
    "code": "10005OG",
    "name": "Helpdesk Operasi Giro",
    "abbreviation": "HOG",
    "regional": "10005",
    "label": "10005OG - Helpdesk Operasi Giro"
  },
  {
    "code": "20000",
    "name": "Medan",
    "abbreviation": "Mdn",
    "regional": "20004",
    "label": "20000 - Medan"
  },
  {
    "code": "20600",
    "name": "Tebingtinggideli",
    "abbreviation": "Tbt",
    "regional": "20004",
    "label": "20600 - Tebingtinggideli"
  },
  {
    "code": "20700",
    "name": "Binjai",
    "abbreviation": "Bij",
    "regional": "20004",
    "label": "20700 - Binjai"
  },
  {
    "code": "20900",
    "name": "Sppmedan",
    "abbreviation": "SppMdn",
    "regional": "20004",
    "label": "20900 - Sppmedan"
  },
  {
    "code": "21100",
    "name": "Pematangsiantar",
    "abbreviation": "Pms",
    "regional": "20004",
    "label": "21100 - Pematangsiantar"
  },
  {
    "code": "21200",
    "name": "Kisaran",
    "abbreviation": "Kis",
    "regional": "20004",
    "label": "21200 - Kisaran"
  },
  {
    "code": "21400",
    "name": "Rantauprapat",
    "abbreviation": "Rap",
    "regional": "20004",
    "label": "21400 - Rantauprapat"
  },
  {
    "code": "22100",
    "name": "Kabanjahe",
    "abbreviation": "Kbe",
    "regional": "20004",
    "label": "22100 - Kabanjahe"
  },
  {
    "code": "22300",
    "name": "Balige",
    "abbreviation": "Blg",
    "regional": "20004",
    "label": "22300 - Balige"
  },
  {
    "code": "22400",
    "name": "Tarutung",
    "abbreviation": "Trt",
    "regional": "20004",
    "label": "22400 - Tarutung"
  },
  {
    "code": "22500",
    "name": "Sibolga",
    "abbreviation": "Sbg",
    "regional": "20004",
    "label": "22500 - Sibolga"
  },
  {
    "code": "22700",
    "name": "Padangsidempuan",
    "abbreviation": "Psp",
    "regional": "20004",
    "label": "22700 - Padangsidempuan"
  },
  {
    "code": "22800",
    "name": "Gunungsitoli",
    "abbreviation": "Gst",
    "regional": "20004",
    "label": "22800 - Gunungsitoli"
  },
  {
    "code": "23000",
    "name": "Bandaaceh",
    "abbreviation": "Bna",
    "regional": "20004",
    "label": "23000 - Bandaaceh"
  },
  {
    "code": "23600",
    "name": "Meulaboh",
    "abbreviation": "Mbo",
    "regional": "20004",
    "label": "23600 - Meulaboh"
  },
  {
    "code": "23700",
    "name": "Tapaktuan",
    "abbreviation": "Ttn",
    "regional": "20004",
    "label": "23700 - Tapaktuan"
  },
  {
    "code": "24100",
    "name": "Sigli",
    "abbreviation": "Sgi",
    "regional": "20004",
    "label": "24100 - Sigli"
  },
  {
    "code": "24300",
    "name": "Lhokseumawe",
    "abbreviation": "Lsm",
    "regional": "20004",
    "label": "24300 - Lhokseumawe"
  },
  {
    "code": "24400",
    "name": "Langsa",
    "abbreviation": "Lgs",
    "regional": "20004",
    "label": "24400 - Langsa"
  },
  {
    "code": "24600",
    "name": "Kutacane",
    "abbreviation": "Ktc",
    "regional": "20004",
    "label": "24600 - Kutacane"
  },
  {
    "code": "25000",
    "name": "Padang",
    "abbreviation": "Pd",
    "regional": "20004",
    "label": "25000 - Padang"
  },
  {
    "code": "25500",
    "name": "Pariaman",
    "abbreviation": "Pmn",
    "regional": "20004",
    "label": "25500 - Pariaman"
  },
  {
    "code": "25600",
    "name": "Painan",
    "abbreviation": "Pnn",
    "regional": "20004",
    "label": "25600 - Painan"
  },
  {
    "code": "26100",
    "name": "Bukittinggi",
    "abbreviation": "Bkt",
    "regional": "20004",
    "label": "26100 - Bukittinggi"
  },
  {
    "code": "26200",
    "name": "Payakumbuh",
    "abbreviation": "Py",
    "regional": "20004",
    "label": "26200 - Payakumbuh"
  },
  {
    "code": "26300",
    "name": "Lubuksikaping",
    "abbreviation": "Lb",
    "regional": "20004",
    "label": "26300 - Lubuksikaping"
  },
  {
    "code": "27100",
    "name": "Padangpanjang",
    "abbreviation": "Pp",
    "regional": "20004",
    "label": "27100 - Padangpanjang"
  },
  {
    "code": "27300",
    "name": "Solok",
    "abbreviation": "Slk",
    "regional": "20004",
    "label": "27300 - Solok"
  },
  {
    "code": "27400",
    "name": "Sawahlunto",
    "abbreviation": "Swl",
    "regional": "20004",
    "label": "27400 - Sawahlunto"
  },
  {
    "code": "28000",
    "name": "Pekanbaru",
    "abbreviation": "Pbr",
    "regional": "20004",
    "label": "28000 - Pekanbaru"
  },
  {
    "code": "28500",
    "name": "Bangkinang",
    "abbreviation": "Bkn",
    "regional": "20004",
    "label": "28500 - Bangkinang"
  },
  {
    "code": "28800",
    "name": "Dumai",
    "abbreviation": "Dum",
    "regional": "20004",
    "label": "28800 - Dumai"
  },
  {
    "code": "29100",
    "name": "Tanjungpinang",
    "abbreviation": "Tpi",
    "regional": "20004",
    "label": "29100 - Tanjungpinang"
  },
  {
    "code": "29200",
    "name": "Tembilahan",
    "abbreviation": "Tbh",
    "regional": "20004",
    "label": "29200 - Tembilahan"
  },
  {
    "code": "29300",
    "name": "Rengat",
    "abbreviation": "Rgt",
    "regional": "20004",
    "label": "29300 - Rengat"
  },
  {
    "code": "29400",
    "name": "Batam",
    "abbreviation": "Btam",
    "regional": "20004",
    "label": "29400 - Batam"
  },
  {
    "code": "30000",
    "name": "Palembang",
    "abbreviation": "Pg",
    "regional": "20004",
    "label": "30000 - Palembang"
  },
  {
    "code": "31100",
    "name": "Prabumulih",
    "abbreviation": "Pbm",
    "regional": "20004",
    "label": "31100 - Prabumulih"
  },
  {
    "code": "31300",
    "name": "Muaraenim",
    "abbreviation": "Me",
    "regional": "20004",
    "label": "31300 - Muaraenim"
  },
  {
    "code": "31400",
    "name": "Lahat",
    "abbreviation": "Lt",
    "regional": "20004",
    "label": "31400 - Lahat"
  },
  {
    "code": "31600",
    "name": "Lubuklinggau",
    "abbreviation": "Llg",
    "regional": "20004",
    "label": "31600 - Lubuklinggau"
  },
  {
    "code": "32100",
    "name": "Baturaja",
    "abbreviation": "Bta",
    "regional": "20004",
    "label": "32100 - Baturaja"
  },
  {
    "code": "33100",
    "name": "Pangkalpinang",
    "abbreviation": "Pgp",
    "regional": "20004",
    "label": "33100 - Pangkalpinang"
  },
  {
    "code": "33400",
    "name": "Tanjungpandan",
    "abbreviation": "Tdn",
    "regional": "20004",
    "label": "33400 - Tanjungpandan"
  },
  {
    "code": "34100",
    "name": "Metro",
    "abbreviation": "Met",
    "regional": "20004",
    "label": "34100 - Metro"
  },
  {
    "code": "34500",
    "name": "Kotabumi",
    "abbreviation": "Kb",
    "regional": "20004",
    "label": "34500 - Kotabumi"
  },
  {
    "code": "35000",
    "name": "Bandarlampung",
    "abbreviation": "Bdl",
    "regional": "20004",
    "label": "35000 - Bandarlampung"
  },
  {
    "code": "36000",
    "name": "Jambi",
    "abbreviation": "Jb",
    "regional": "20004",
    "label": "36000 - Jambi"
  },
  {
    "code": "37100",
    "name": "Sungaipenuh",
    "abbreviation": "Spn",
    "regional": "20004",
    "label": "37100 - Sungaipenuh"
  },
  {
    "code": "37200",
    "name": "Muarabungo",
    "abbreviation": "Mab",
    "regional": "20004",
    "label": "37200 - Muarabungo"
  },
  {
    "code": "38000",
    "name": "Bengkulu",
    "abbreviation": "Bn",
    "regional": "20004",
    "label": "38000 - Bengkulu"
  },
  {
    "code": "39100",
    "name": "Curup",
    "abbreviation": "Crp",
    "regional": "20004",
    "label": "39100 - Curup"
  },
  {
    "code": "40000",
    "name": "Bandung",
    "abbreviation": "Bd",
    "regional": "40004",
    "label": "40000 - Bandung"
  },
  {
    "code": "40100",
    "name": "Ujungberung",
    "abbreviation": "Ujb-1",
    "regional": "40004",
    "label": "40100 - Ujungberung"
  },
  {
    "code": "40400",
    "name": "Sppbandung",
    "abbreviation": "SppBd",
    "regional": "40004",
    "label": "40400 - Sppbandung"
  },
  {
    "code": "40500",
    "name": "Cimahi",
    "abbreviation": "Cmi",
    "regional": "40004",
    "label": "40500 - Cimahi"
  },
  {
    "code": "40900",
    "name": "Soreang",
    "abbreviation": "Srg",
    "regional": "40004",
    "label": "40900 - Soreang"
  },
  {
    "code": "41100",
    "name": "Purwakarta",
    "abbreviation": "Pwk",
    "regional": "40004",
    "label": "41100 - Purwakarta"
  },
  {
    "code": "41200",
    "name": "Subang",
    "abbreviation": "Su",
    "regional": "40004",
    "label": "41200 - Subang"
  },
  {
    "code": "41300",
    "name": "Karawang",
    "abbreviation": "Kw",
    "regional": "40004",
    "label": "41300 - Karawang"
  },
  {
    "code": "43100",
    "name": "Sukabumi",
    "abbreviation": "Si",
    "regional": "40004",
    "label": "43100 - Sukabumi"
  },
  {
    "code": "43200",
    "name": "Cianjur",
    "abbreviation": "Cj",
    "regional": "40004",
    "label": "43200 - Cianjur"
  },
  {
    "code": "44100",
    "name": "Garut",
    "abbreviation": "Grt",
    "regional": "40004",
    "label": "44100 - Garut"
  },
  {
    "code": "45100",
    "name": "Cirebon",
    "abbreviation": "Cn",
    "regional": "40004",
    "label": "45100 - Cirebon"
  },
  {
    "code": "45200",
    "name": "Indramayu",
    "abbreviation": "Im",
    "regional": "40004",
    "label": "45200 - Indramayu"
  },
  {
    "code": "45300",
    "name": "Sumedang",
    "abbreviation": "Smd",
    "regional": "40004",
    "label": "45300 - Sumedang"
  },
  {
    "code": "45400",
    "name": "Majalengka",
    "abbreviation": "Mjl",
    "regional": "40004",
    "label": "45400 - Majalengka"
  },
  {
    "code": "45500",
    "name": "Kuningan",
    "abbreviation": "Kng",
    "regional": "40004",
    "label": "45500 - Kuningan"
  },
  {
    "code": "46100",
    "name": "Tasikmalaya",
    "abbreviation": "Tsm",
    "regional": "40004",
    "label": "46100 - Tasikmalaya"
  },
  {
    "code": "46200",
    "name": "Ciamis",
    "abbreviation": "Ci",
    "regional": "40004",
    "label": "46200 - Ciamis"
  },
  {
    "code": "46300",
    "name": "Banjar",
    "abbreviation": "Bjr",
    "regional": "40004",
    "label": "46300 - Banjar"
  },
  {
    "code": "10004",
    "name": "Regional 2 Jakarta",
    "abbreviation": "Reg02",
    "regional": "40005",
    "label": "10004 - Regional 2 Jakarta"
  },
  {
    "code": "10005",
    "name": "Kantor Pusat Jakarta",
    "abbreviation": "KP",
    "regional": "40005",
    "label": "10005 - Kantor Pusat Jakarta"
  },
  {
    "code": "20004",
    "name": "Regional 1 Medan",
    "abbreviation": "Reg01",
    "regional": "40005",
    "label": "20004 - Regional 1 Medan"
  },
  {
    "code": "40004",
    "name": "Regional 3 Bandung",
    "abbreviation": "Reg03",
    "regional": "40005",
    "label": "40004 - Regional 3 Bandung"
  },
  {
    "code": "40005",
    "name": "Kantor Pusat Bandung",
    "abbreviation": "KP",
    "regional": "40005",
    "label": "40005 - Kantor Pusat Bandung"
  },
  {
    "code": "40005AG",
    "name": "Helpdesk Agenpos",
    "abbreviation": "HAG",
    "regional": "40005",
    "label": "40005AG - Helpdesk Agenpos"
  },
  {
    "code": "40005BC",
    "name": "Haloposcarebc",
    "abbreviation": "HBC",
    "regional": "40005",
    "label": "40005BC - Haloposcarebc"
  },
  {
    "code": "40005CC",
    "name": "Haloposcare",
    "abbreviation": "HPC",
    "regional": "40005",
    "label": "40005CC - Haloposcare"
  },
  {
    "code": "40005JK",
    "name": "Helpdesk Jaskug",
    "abbreviation": "HJK",
    "regional": "40005",
    "label": "40005JK - Helpdesk Jaskug"
  },
  {
    "code": "40005PI",
    "name": "Posinternasional",
    "abbreviation": "PI",
    "regional": "40005",
    "label": "40005PI - Posinternasional"
  },
  {
    "code": "40115JK",
    "name": "Haloposjaskug",
    "abbreviation": "HPJ",
    "regional": "40005",
    "label": "40115JK - Haloposjaskug"
  },
  {
    "code": "50004",
    "name": "Regional 4 Semarang",
    "abbreviation": "Reg04",
    "regional": "40005",
    "label": "50004 - Regional 4 Semarang"
  },
  {
    "code": "60004",
    "name": "Regional 5 Surabaya",
    "abbreviation": "Reg05",
    "regional": "40005",
    "label": "60004 - Regional 5 Surabaya"
  },
  {
    "code": "90004",
    "name": "Regional 6 Makassar",
    "abbreviation": "Reg06",
    "regional": "40005",
    "label": "90004 - Regional 6 Makassar"
  },
  {
    "code": "50000",
    "name": "Semarang",
    "abbreviation": "Sm",
    "regional": "50004",
    "label": "50000 - Semarang"
  },
  {
    "code": "50400",
    "name": "Sppsemarang",
    "abbreviation": "SppSm",
    "regional": "50004",
    "label": "50400 - Sppsemarang"
  },
  {
    "code": "50500",
    "name": "Ungaran",
    "abbreviation": "Unr",
    "regional": "50004",
    "label": "50500 - Ungaran"
  },
  {
    "code": "50700",
    "name": "Salatiga",
    "abbreviation": "Sa.",
    "regional": "50004",
    "label": "50700 - Salatiga"
  },
  {
    "code": "51100",
    "name": "Pekalongan",
    "abbreviation": "Pk",
    "regional": "50004",
    "label": "51100 - Pekalongan"
  },
  {
    "code": "51300",
    "name": "Kendal",
    "abbreviation": "Kl",
    "regional": "50004",
    "label": "51300 - Kendal"
  },
  {
    "code": "52100",
    "name": "Tegal",
    "abbreviation": "Tg",
    "regional": "50004",
    "label": "52100 - Tegal"
  },
  {
    "code": "52200",
    "name": "Brebes",
    "abbreviation": "Bb",
    "regional": "50004",
    "label": "52200 - Brebes"
  },
  {
    "code": "52300",
    "name": "Pemalang",
    "abbreviation": "Pml",
    "regional": "50004",
    "label": "52300 - Pemalang"
  },
  {
    "code": "53100",
    "name": "Purwokerto",
    "abbreviation": "Pwt",
    "regional": "50004",
    "label": "53100 - Purwokerto"
  },
  {
    "code": "53200",
    "name": "Cilacap",
    "abbreviation": "Cp",
    "regional": "50004",
    "label": "53200 - Cilacap"
  },
  {
    "code": "53300",
    "name": "Purbalingga",
    "abbreviation": "Pbg",
    "regional": "50004",
    "label": "53300 - Purbalingga"
  },
  {
    "code": "53400",
    "name": "Banjarnegara",
    "abbreviation": "Ba",
    "regional": "50004",
    "label": "53400 - Banjarnegara"
  },
  {
    "code": "54100",
    "name": "Purworejo",
    "abbreviation": "Pwr",
    "regional": "50004",
    "label": "54100 - Purworejo"
  },
  {
    "code": "54300",
    "name": "Kebumen",
    "abbreviation": "Km",
    "regional": "50004",
    "label": "54300 - Kebumen"
  },
  {
    "code": "55000",
    "name": "Yogyakarta",
    "abbreviation": "Yk",
    "regional": "50004",
    "label": "55000 - Yogyakarta"
  },
  {
    "code": "55400",
    "name": "Sppyogyakarta",
    "abbreviation": "SppYk",
    "regional": "50004",
    "label": "55400 - Sppyogyakarta"
  },
  {
    "code": "55600",
    "name": "Watesyogya",
    "abbreviation": "Wt",
    "regional": "50004",
    "label": "55600 - Watesyogya"
  },
  {
    "code": "55700",
    "name": "Bantul",
    "abbreviation": "Bul",
    "regional": "50004",
    "label": "55700 - Bantul"
  },
  {
    "code": "55800",
    "name": "Wonosariyogya",
    "abbreviation": "Wno",
    "regional": "50004",
    "label": "55800 - Wonosariyogya"
  },
  {
    "code": "56100",
    "name": "Magelang",
    "abbreviation": "Mg",
    "regional": "50004",
    "label": "56100 - Magelang"
  },
  {
    "code": "56200",
    "name": "Temanggung",
    "abbreviation": "Tmg",
    "regional": "50004",
    "label": "56200 - Temanggung"
  },
  {
    "code": "56300",
    "name": "Wonosobo",
    "abbreviation": "Ws",
    "regional": "50004",
    "label": "56300 - Wonosobo"
  },
  {
    "code": "57100",
    "name": "Solo",
    "abbreviation": "Slo",
    "regional": "50004",
    "label": "57100 - Solo"
  },
  {
    "code": "57200",
    "name": "Sragen",
    "abbreviation": "Sr",
    "regional": "50004",
    "label": "57200 - Sragen"
  },
  {
    "code": "57300",
    "name": "Boyolali",
    "abbreviation": "Bi",
    "regional": "50004",
    "label": "57300 - Boyolali"
  },
  {
    "code": "57400",
    "name": "Klaten",
    "abbreviation": "Kt.",
    "regional": "50004",
    "label": "57400 - Klaten"
  },
  {
    "code": "57500",
    "name": "Sukoharjo",
    "abbreviation": "Skh",
    "regional": "50004",
    "label": "57500 - Sukoharjo"
  },
  {
    "code": "57600",
    "name": "Wonogiri",
    "abbreviation": "Wng",
    "regional": "50004",
    "label": "57600 - Wonogiri"
  },
  {
    "code": "57700",
    "name": "Karanganyar",
    "abbreviation": "Kay",
    "regional": "50004",
    "label": "57700 - Karanganyar"
  },
  {
    "code": "58100",
    "name": "Purwodadigrobogan",
    "abbreviation": "Pw",
    "regional": "50004",
    "label": "58100 - Purwodadigrobogan"
  },
  {
    "code": "58200",
    "name": "Blora",
    "abbreviation": "Bla",
    "regional": "50004",
    "label": "58200 - Blora"
  },
  {
    "code": "59100",
    "name": "Pati",
    "abbreviation": "Pt",
    "regional": "50004",
    "label": "59100 - Pati"
  },
  {
    "code": "59300",
    "name": "Kudus",
    "abbreviation": "Ks",
    "regional": "50004",
    "label": "59300 - Kudus"
  },
  {
    "code": "59400",
    "name": "Jepara",
    "abbreviation": "Jpa",
    "regional": "50004",
    "label": "59400 - Jepara"
  },
  {
    "code": "60000",
    "name": "Surabaya",
    "abbreviation": "Sb",
    "regional": "60004",
    "label": "60000 - Surabaya"
  },
  {
    "code": "60300",
    "name": "Surabayaselatan",
    "abbreviation": "Sbs-1",
    "regional": "60004",
    "label": "60300 - Surabayaselatan"
  },
  {
    "code": "60400",
    "name": "Sppsurabaya",
    "abbreviation": "SppSb",
    "regional": "60004",
    "label": "60400 - Sppsurabaya"
  },
  {
    "code": "60900",
    "name": "Ipc Surabaya",
    "abbreviation": "ipcsb",
    "regional": "60004",
    "label": "60900 - Ipc Surabaya"
  },
  {
    "code": "61100",
    "name": "Gresik",
    "abbreviation": "Gs",
    "regional": "60004",
    "label": "61100 - Gresik"
  },
  {
    "code": "61200",
    "name": "Sidoarjo",
    "abbreviation": "Sda",
    "regional": "60004",
    "label": "61200 - Sidoarjo"
  },
  {
    "code": "61300",
    "name": "Mojokerto",
    "abbreviation": "Mr.",
    "regional": "60004",
    "label": "61300 - Mojokerto"
  },
  {
    "code": "61400",
    "name": "Jombang",
    "abbreviation": "Jg",
    "regional": "60004",
    "label": "61400 - Jombang"
  },
  {
    "code": "62100",
    "name": "Bojonegoro",
    "abbreviation": "Bj",
    "regional": "60004",
    "label": "62100 - Bojonegoro"
  },
  {
    "code": "62200",
    "name": "Lamongan",
    "abbreviation": "Lmg",
    "regional": "60004",
    "label": "62200 - Lamongan"
  },
  {
    "code": "62300",
    "name": "Tuban",
    "abbreviation": "Tn",
    "regional": "60004",
    "label": "62300 - Tuban"
  },
  {
    "code": "63100",
    "name": "Madiun",
    "abbreviation": "Mn",
    "regional": "60004",
    "label": "63100 - Madiun"
  },
  {
    "code": "63200",
    "name": "Ngawi",
    "abbreviation": "Nw",
    "regional": "60004",
    "label": "63200 - Ngawi"
  },
  {
    "code": "63300",
    "name": "Magetan",
    "abbreviation": "Mgt",
    "regional": "60004",
    "label": "63300 - Magetan"
  },
  {
    "code": "63400",
    "name": "Ponorogo",
    "abbreviation": "Po",
    "regional": "60004",
    "label": "63400 - Ponorogo"
  },
  {
    "code": "63500",
    "name": "Pacitan",
    "abbreviation": "Pn",
    "regional": "60004",
    "label": "63500 - Pacitan"
  },
  {
    "code": "64100",
    "name": "Kediri",
    "abbreviation": "Kd.",
    "regional": "60004",
    "label": "64100 - Kediri"
  },
  {
    "code": "64200",
    "name": "Pare",
    "abbreviation": "Pe",
    "regional": "60004",
    "label": "64200 - Pare"
  },
  {
    "code": "64400",
    "name": "Nganjuk",
    "abbreviation": "Nj",
    "regional": "60004",
    "label": "64400 - Nganjuk"
  },
  {
    "code": "65100",
    "name": "Malang",
    "abbreviation": "Ml",
    "regional": "60004",
    "label": "65100 - Malang"
  },
  {
    "code": "65300",
    "name": "Batu",
    "abbreviation": "Batu",
    "regional": "60004",
    "label": "65300 - Batu"
  },
  {
    "code": "66100",
    "name": "Blitar",
    "abbreviation": "Bl",
    "regional": "60004",
    "label": "66100 - Blitar"
  },
  {
    "code": "66200",
    "name": "Tulungagung",
    "abbreviation": "Ta",
    "regional": "60004",
    "label": "66200 - Tulungagung"
  },
  {
    "code": "66300",
    "name": "Trenggalek",
    "abbreviation": "Tl",
    "regional": "60004",
    "label": "66300 - Trenggalek"
  },
  {
    "code": "67100",
    "name": "Pasuruan",
    "abbreviation": "Ps",
    "regional": "60004",
    "label": "67100 - Pasuruan"
  },
  {
    "code": "67200",
    "name": "Probolinggo",
    "abbreviation": "Pb",
    "regional": "60004",
    "label": "67200 - Probolinggo"
  },
  {
    "code": "67300",
    "name": "Lumajang",
    "abbreviation": "Lm",
    "regional": "60004",
    "label": "67300 - Lumajang"
  },
  {
    "code": "68100",
    "name": "Jember",
    "abbreviation": "Jr",
    "regional": "60004",
    "label": "68100 - Jember"
  },
  {
    "code": "68200",
    "name": "Bondowoso",
    "abbreviation": "Bo",
    "regional": "60004",
    "label": "68200 - Bondowoso"
  },
  {
    "code": "68300",
    "name": "Situbondo",
    "abbreviation": "Sit",
    "regional": "60004",
    "label": "68300 - Situbondo"
  },
  {
    "code": "68400",
    "name": "Banyuwangi",
    "abbreviation": "Bw",
    "regional": "60004",
    "label": "68400 - Banyuwangi"
  },
  {
    "code": "69100",
    "name": "Bangkalan",
    "abbreviation": "Bkl",
    "regional": "60004",
    "label": "69100 - Bangkalan"
  },
  {
    "code": "69200",
    "name": "Sampang",
    "abbreviation": "Smp",
    "regional": "60004",
    "label": "69200 - Sampang"
  },
  {
    "code": "69300",
    "name": "Pamekasan",
    "abbreviation": "Pm",
    "regional": "60004",
    "label": "69300 - Pamekasan"
  },
  {
    "code": "69400",
    "name": "Sumenep",
    "abbreviation": "Smp",
    "regional": "60004",
    "label": "69400 - Sumenep"
  },
  {
    "code": "80000",
    "name": "Denpasar",
    "abbreviation": "Dpr",
    "regional": "60004",
    "label": "80000 - Denpasar"
  },
  {
    "code": "80400",
    "name": "Sppdenpasar",
    "abbreviation": "SppDpr",
    "regional": "60004",
    "label": "80400 - Sppdenpasar"
  },
  {
    "code": "80500",
    "name": "Gianyar",
    "abbreviation": "Gin",
    "regional": "60004",
    "label": "80500 - Gianyar"
  },
  {
    "code": "80900",
    "name": "Ipc Denpasar",
    "abbreviation": "ipcdpr",
    "regional": "60004",
    "label": "80900 - Ipc Denpasar"
  },
  {
    "code": "81100",
    "name": "Singaraja",
    "abbreviation": "Sgr",
    "regional": "60004",
    "label": "81100 - Singaraja"
  },
  {
    "code": "82100",
    "name": "Tabanan",
    "abbreviation": "Tbn",
    "regional": "60004",
    "label": "82100 - Tabanan"
  },
  {
    "code": "83000",
    "name": "Mataram",
    "abbreviation": "Mtr",
    "regional": "60004",
    "label": "83000 - Mataram"
  },
  {
    "code": "83600",
    "name": "Selong",
    "abbreviation": "Sel",
    "regional": "60004",
    "label": "83600 - Selong"
  },
  {
    "code": "84100",
    "name": "Bima",
    "abbreviation": "Bim",
    "regional": "60004",
    "label": "84100 - Bima"
  },
  {
    "code": "84300",
    "name": "Sumbawabesar",
    "abbreviation": "Sbw",
    "regional": "60004",
    "label": "84300 - Sumbawabesar"
  },
  {
    "code": "85000",
    "name": "Kupang",
    "abbreviation": "Kpa",
    "regional": "60004",
    "label": "85000 - Kupang"
  },
  {
    "code": "85500",
    "name": "Soe",
    "abbreviation": "Se",
    "regional": "60004",
    "label": "85500 - Soe"
  },
  {
    "code": "85700",
    "name": "Atambua",
    "abbreviation": "Atb",
    "regional": "60004",
    "label": "85700 - Atambua"
  },
  {
    "code": "86100",
    "name": "Maumere",
    "abbreviation": "Mme",
    "regional": "60004",
    "label": "86100 - Maumere"
  },
  {
    "code": "86300",
    "name": "Ende",
    "abbreviation": "End",
    "regional": "60004",
    "label": "86300 - Ende"
  },
  {
    "code": "86700",
    "name": "Komodo",
    "abbreviation": "Kmdo",
    "regional": "60004",
    "label": "86700 - Komodo"
  },
  {
    "code": "87100",
    "name": "Waingapu",
    "abbreviation": "Wgp",
    "regional": "60004",
    "label": "87100 - Waingapu"
  },
  {
    "code": "70000",
    "name": "Banjarmasin",
    "abbreviation": "Bjm",
    "regional": "90004",
    "label": "70000 - Banjarmasin"
  },
  {
    "code": "70400",
    "name": "Sppbanjarmasin",
    "abbreviation": "SppBjm",
    "regional": "90004",
    "label": "70400 - Sppbanjarmasin"
  },
  {
    "code": "70700",
    "name": "Banjarbaru",
    "abbreviation": "Bjb",
    "regional": "90004",
    "label": "70700 - Banjarbaru"
  },
  {
    "code": "71200",
    "name": "Kandangan",
    "abbreviation": "Kgn",
    "regional": "90004",
    "label": "71200 - Kandangan"
  },
  {
    "code": "71400",
    "name": "Amuntai",
    "abbreviation": "Amt",
    "regional": "90004",
    "label": "71400 - Amuntai"
  },
  {
    "code": "72200",
    "name": "Batulicin",
    "abbreviation": "Btl",
    "regional": "90004",
    "label": "72200 - Batulicin"
  },
  {
    "code": "73000",
    "name": "Palangkaraya",
    "abbreviation": "Plk",
    "regional": "90004",
    "label": "73000 - Palangkaraya"
  },
  {
    "code": "73700",
    "name": "Buntok",
    "abbreviation": "Bnt",
    "regional": "90004",
    "label": "73700 - Buntok"
  },
  {
    "code": "74100",
    "name": "Pangkalanbun",
    "abbreviation": "Pbu",
    "regional": "90004",
    "label": "74100 - Pangkalanbun"
  },
  {
    "code": "74300",
    "name": "Sampit",
    "abbreviation": "Spt",
    "regional": "90004",
    "label": "74300 - Sampit"
  },
  {
    "code": "75000",
    "name": "Samarinda",
    "abbreviation": "Smr",
    "regional": "90004",
    "label": "75000 - Samarinda"
  },
  {
    "code": "75300",
    "name": "Bontang",
    "abbreviation": "Bot",
    "regional": "90004",
    "label": "75300 - Bontang"
  },
  {
    "code": "75500",
    "name": "Tenggarong",
    "abbreviation": "Trg",
    "regional": "90004",
    "label": "75500 - Tenggarong"
  },
  {
    "code": "76100",
    "name": "Balikpapan",
    "abbreviation": "Bpp",
    "regional": "90004",
    "label": "76100 - Balikpapan"
  },
  {
    "code": "77000",
    "name": "Tanjungselor",
    "abbreviation": "Tse1",
    "regional": "90004",
    "label": "77000 - Tanjungselor"
  },
  {
    "code": "77100",
    "name": "Tarakan",
    "abbreviation": "Tar",
    "regional": "90004",
    "label": "77100 - Tarakan"
  },
  {
    "code": "77300",
    "name": "Tanjungredeb",
    "abbreviation": "Tnr",
    "regional": "90004",
    "label": "77300 - Tanjungredeb"
  },
  {
    "code": "78000",
    "name": "Pontianak",
    "abbreviation": "Ptk",
    "regional": "90004",
    "label": "78000 - Pontianak"
  },
  {
    "code": "78500",
    "name": "Sanggau",
    "abbreviation": "Sag",
    "regional": "90004",
    "label": "78500 - Sanggau"
  },
  {
    "code": "78600",
    "name": "Sintang",
    "abbreviation": "Stg",
    "regional": "90004",
    "label": "78600 - Sintang"
  },
  {
    "code": "78800",
    "name": "Ketapang",
    "abbreviation": "Ktp",
    "regional": "90004",
    "label": "78800 - Ketapang"
  },
  {
    "code": "79100",
    "name": "Singkawang",
    "abbreviation": "Sw",
    "regional": "90004",
    "label": "79100 - Singkawang"
  },
  {
    "code": "90000",
    "name": "Makassar",
    "abbreviation": "Ms",
    "regional": "90004",
    "label": "90000 - Makassar"
  },
  {
    "code": "90400",
    "name": "Sppmakassar",
    "abbreviation": "SppMs",
    "regional": "90004",
    "label": "90400 - Sppmakassar"
  },
  {
    "code": "91100",
    "name": "Parepare",
    "abbreviation": "Pre",
    "regional": "90004",
    "label": "91100 - Parepare"
  },
  {
    "code": "91500",
    "name": "Mamuju",
    "abbreviation": "Mam",
    "regional": "90004",
    "label": "91500 - Mamuju"
  },
  {
    "code": "91900",
    "name": "Palopo",
    "abbreviation": "Plp",
    "regional": "90004",
    "label": "91900 - Palopo"
  },
  {
    "code": "92500",
    "name": "Bulukumba",
    "abbreviation": "Blk",
    "regional": "90004",
    "label": "92500 - Bulukumba"
  },
  {
    "code": "92700",
    "name": "Watampone",
    "abbreviation": "Wtp",
    "regional": "90004",
    "label": "92700 - Watampone"
  },
  {
    "code": "93000",
    "name": "Kendari",
    "abbreviation": "Kdi",
    "regional": "90004",
    "label": "93000 - Kendari"
  },
  {
    "code": "93700",
    "name": "Baubau",
    "abbreviation": "Bau",
    "regional": "90004",
    "label": "93700 - Baubau"
  },
  {
    "code": "94000",
    "name": "Palu",
    "abbreviation": "Pal",
    "regional": "90004",
    "label": "94000 - Palu"
  },
  {
    "code": "94700",
    "name": "Luwuk",
    "abbreviation": "Lk",
    "regional": "90004",
    "label": "94700 - Luwuk"
  },
  {
    "code": "95000",
    "name": "Manado",
    "abbreviation": "Mo",
    "regional": "90004",
    "label": "95000 - Manado"
  },
  {
    "code": "95700",
    "name": "Kotamobagu",
    "abbreviation": "Ktg",
    "regional": "90004",
    "label": "95700 - Kotamobagu"
  },
  {
    "code": "96100",
    "name": "Gorontalo",
    "abbreviation": "Gt",
    "regional": "90004",
    "label": "96100 - Gorontalo"
  },
  {
    "code": "97000",
    "name": "Ambon",
    "abbreviation": "Ab",
    "regional": "90004",
    "label": "97000 - Ambon"
  },
  {
    "code": "97600",
    "name": "Tual",
    "abbreviation": "Tul",
    "regional": "90004",
    "label": "97600 - Tual"
  },
  {
    "code": "97700",
    "name": "Ternate",
    "abbreviation": "Tt",
    "regional": "90004",
    "label": "97700 - Ternate"
  },
  {
    "code": "98100",
    "name": "Biak",
    "abbreviation": "Bia",
    "regional": "90004",
    "label": "98100 - Biak"
  },
  {
    "code": "98300",
    "name": "Manokwari",
    "abbreviation": "Mw",
    "regional": "90004",
    "label": "98300 - Manokwari"
  },
  {
    "code": "98400",
    "name": "Sorong",
    "abbreviation": "Son",
    "regional": "90004",
    "label": "98400 - Sorong"
  },
  {
    "code": "98800",
    "name": "Nabire",
    "abbreviation": "Nab",
    "regional": "90004",
    "label": "98800 - Nabire"
  },
  {
    "code": "99000",
    "name": "Jayapura",
    "abbreviation": "Jap",
    "regional": "90004",
    "label": "99000 - Jayapura"
  },
  {
    "code": "99100",
    "name": "Sppsentani",
    "abbreviation": "SppSen",
    "regional": "90004",
    "label": "99100 - Sppsentani"
  },
  {
    "code": "99600",
    "name": "Merauke",
    "abbreviation": "Mrk",
    "regional": "90004",
    "label": "99600 - Merauke"
  },
  {
    "code": "99900",
    "name": "Timika",
    "abbreviation": "Tmi",
    "regional": "90004",
    "label": "99900 - Timika"
  }
];

export const POPULAR_OFFICES = [
  { code: '40005CC', name: 'Call Center Pusat', label: '40005CC - Call Center Pusat' },
  { code: '50000', name: 'KCU Surabaya', label: '50000 - KCU Surabaya' },
  { code: '40000', name: 'KCU Bandung', label: '40000 - KCU Bandung' },
  { code: '10000', name: 'KCU Jakarta Pusat', label: '10000 - KCU Jakarta Pusat' },
  { code: '12000', name: 'KCU Jakarta Selatan', label: '12000 - KCU Jakarta Selatan' },
  { code: '60000', name: 'KCU Semarang', label: '60000 - KCU Semarang' },
  { code: '55000', name: 'KCU Yogyakarta', label: '55000 - KCU Yogyakarta' },
  { code: '20000', name: 'KCU Medan', label: '20000 - KCU Medan' },
  { code: '90000', name: 'KCU Makassar', label: '90000 - KCU Makassar' },
  { code: '80000', name: 'KCU Denpasar', label: '80000 - KCU Denpasar' },
];

export function getComplaintTypeLabel(code) {
  const item = COMPLAINT_TYPE_MASTER.find((c) => String(c.code) === String(code));
  return item ? item.label : (code ? Kode  : '-');
}

export function getShippingServiceLabel(code) {
  const item = SHIPPING_SERVICE_MASTER.find((s) => String(s.code).toLowerCase() === String(code).toLowerCase());
  return item ? item.label : (code || '-');
}

export function getOfficeLabel(code) {
  const item = OFFICE_MASTER.find((o) => String(o.code).toLowerCase() === String(code).toLowerCase());
  return item ? item.label : (code || '-');
}
