// Lazy-Loaded 110+ Curated Typing Topics (Lirik & Lagu Nusantara, Indonesia, Luar Negeri, Wisata, KRL, IT, Sains)

export const TOPIC_CATEGORIES = [
  'Semua',
  'Lirik & Lagu',
  'Indonesia',
  'Luar Negeri',
  'Wisata',
  'KRL & Transportasi',
  'IT & Teknologi',
  'Sains & Produktif'
];

// Format: [id, title, category, text]
const RAW_TOPICS = [
  // 1. Lirik & Lagu (18) — Lagu Daerah/Nasional domain publik & lirik orisinal ritmis
  ['lirik-tanah-airku', 'Lirik: Tanah Airku', 'Lirik & Lagu', 'Tanah airku tidak kulupakan, kan terkenang selama hidupku. Biarpun saya pergi jauh, tidak kan hilang dari kalbu. Tanah ku yang kucintai engkau kuhargai.'],
  ['lirik-rayuan-pulau', 'Lirik: Rayuan Pulau Kelapa', 'Lirik & Lagu', 'Tanah airku Indonesia, negeri elok amat kucinta. Tanah tumpah darahku yang mulia, yang kupuja sepanjang masa. Melambai-lambai nyiur di pantai, berbisik-bisik raja kelana.'],
  ['lirik-bengawan-solo', 'Lirik: Bengawan Solo', 'Lirik & Lagu', 'Bengawan Solo riwayatmu ini, sedari dulu jadi perhatian insani. Musim kemarau tak seberapa airmu, di musim hujan air meluap sampai jauh.'],
  ['lirik-gundul-pacul', 'Lirik: Gundul-Gundul Pacul', 'Lirik & Lagu', 'Gundul-gundul pacul cul gembelengan, nyunggi-nyunggi wakul kul gembelengan. Wakul ngglimpang segane dadi sak latar, wakul ngglimpang segane dadi sak latar.'],
  ['lirik-yamko-rambe', 'Lirik: Yamko Rambe Yamko', 'Lirik & Lagu', 'Hee yamko rambe yamko aronawa kombe, hee yamko rambe yamko aronawa kombe. Temino kibe kubano ko bombe ko yuma no bungo awe ade.'],
  ['lirik-ampar-pisang', 'Lirik: Ampar-Ampar Pisang', 'Lirik & Lagu', 'Ampar-ampar pisang, pisangku balum masak. Masak sabigi dihurung bari-bari, masak sabigi dihurung bari-bari. Mangga lepak mangga lepok, patah kayu bengkok.'],
  ['lirik-apuse', 'Lirik: Apuse (Papua)', 'Lirik & Lagu', 'Apuse kokon dao yarabe soren doreri, wuf lenso bani nema baki pase. Arafabye aswarakwar, arafabye aswarakwar.'],
  ['lirik-soleram', 'Lirik: Soleram (Riau)', 'Lirik & Lagu', 'Soleram soleram, soleram anak yang manis. Anak manis janganlah dicium sayang, kalau dicium merahlah pipinya.'],
  ['lirik-rasa-sayange', 'Lirik: Rasa Sayange (Maluku)', 'Lirik & Lagu', 'Rasa sayange rasa sayang-sayange, lihat dari jauh rasa sayang-sayange. Kalau ada sumur di ladang boleh kita menumpang mandi, kalau ada umur yang panjang boleh kita berjumpa lagi.'],
  ['lirik-kakaktua', 'Lirik: Burung Kakaktua', 'Lirik & Lagu', 'Burung kakaktua hinggap di jendela, nenek sudah tua giginya tinggal dua. Trek dung trek dung trek dung la la la, burung kakaktua.'],
  ['lirik-kicir-kicir', 'Lirik: Kicir-Kicir (Betawi)', 'Lirik & Lagu', 'Kicir-kicir ini lagunya, lagu lama ya tuan dari Jakarta. Saya menyanyi ya tuan memang sengaja, untuk menghibur menghibur hati nan duka.'],
  ['lirik-manuk-dadali', 'Lirik: Manuk Dadali (Sunda)', 'Lirik & Lagu', 'Mesat ngapung luhur jauh di awang-awang, meberkeun jangjangna bangun taya karingrang. Kukuna ranggoas reujeung pamatukna ngeluk, ngapak mega bari hiberna tarik nyuruwuk.'],
  ['lirik-senja-pelabuhan', 'Lirik Orisinal: Senja di Pelabuhan', 'Lirik & Lagu', 'Langit jingga jatuh perlahan di ujung dermaga, ombak kecil menyapa langkah yang mulai lega. Semua resah kemarin biarlah larut bersama angin malam yang tenang.'],
  ['lirik-hujan-stasiun', 'Lirik Orisinal: Hujan di Peron', 'Lirik & Lagu', 'Rintik hujan menari di atas atap peron tua, lampu kota berkilau seperti nada yang menyapa. Kereta terakhir melaju membawa rindu menuju rumah yang hangat.'],
  ['lirik-langkah-pagi', 'Lirik Orisinal: Langkah Pagi', 'Lirik & Lagu', 'Embunku jatuh di daun hijau sebelum fajar menyapa, suara burung menyanyikan harapan yang sederhana. Buka jendela dan sambut hari dengan senyum yang jujur.'],
  ['lirik-kopi-malam', 'Lirik Orisinal: Kopi Tengah Malam', 'Lirik & Lagu', 'Aroma kopi hitam menemani bait kata yang belum selesai, detik jam berdetak pelan di ruang kerja yang damai. Biarlah lelah hari ini berubah menjadi cerita esok pagi.'],
  ['lirik-jalan-pulang', 'Lirik Orisinal: Jalan Pulang', 'Lirik & Lagu', 'Sejauh apa pun langkah kaki menelusuri kota asing, selalu ada satu nama yang memanggil kita kembali pulang. Di sanalah tawa hangat menunggu di balik pintu kayu.'],
  ['lirik-langit-bebas', 'Lirik Orisinal: Langit Tanpa Batas', 'Lirik & Lagu', 'Jangan takut menatap cakrawala yang luas membentang, sayap mimpi tumbuh kuat saat kita berani terbang. Setiap nada perjuangan akan menemukan panggung indahnya sendiri.'],

  // 2. Tentang Indonesia (16)
  ['id-nusantara', 'Kepulauan Nusantara', 'Indonesia', 'Indonesia membentang dari Sabang hingga Merauke dengan lebih dari tujuh belas ribu pulau yang dipersatukan oleh laut biru, budaya ramah, dan semangat gotong royong.'],
  ['id-bahasa', 'Bahasa Indonesia Pemersatu', 'Indonesia', 'Sejak Sumpah Pemuda tahun seribu sembilan ratus dua puluh delapan, bahasa Indonesia menjadi jembatan komunikasi yang menghubungkan ratusan suku bangsa di seluruh Nusantara.'],
  ['id-kuliner-rendang', 'Kekayaan Kuliner Nusantara', 'Indonesia', 'Dari rendang Minangkabau yang kaya rempah hingga soto hangat di sudut kota Jawa, setiap hidangan Indonesia menyimpan sejarah panjang cita rasa dan tradisi keluarga.'],
  ['id-batik', 'Batik Warisan Budaya Dunia', 'Indonesia', 'Setiap goresan canting pada kain batik tulis bukan sekadar motif indah, melainkan doa, filosofi hidup, dan identitas daerah yang diakui oleh dunia internasional.'],
  ['id-kopi', 'Kopi Pilihan dari Nusantara', 'Indonesia', 'Tanah vulkanik yang subur melahirkan biji kopi legendaris mulai dari Gayo Aceh, Mandailing, Kintamani Bali, hingga Toraja dan Wamena yang mendunia.'],
  ['id-gotong-royong', 'Gotong Royong Era Digital', 'Indonesia', 'Nilai gotong royong kini hadir dalam wujud kolaborasi digital, komunitas terbuka, dan solidaritas warga yang saling membantu dengan cepat saat terjadi bencana.'],
  ['id-umkm', 'Semangat UMKM & Ekonomi Kreatif', 'Indonesia', 'Pelaku usaha mikro dan kreatif di berbagai daerah terus berinovasi memanfaatkan toko daring, desain kemasan modern, dan pembayaran digital untuk menembus pasar global.'],
  ['id-rempah', 'Jejak Rempah Kepulauan', 'Indonesia', 'Cengkih, pala, kayu manis, dan lada hitam dari Maluku pernah menjadi komoditas paling berharga di jalur perdagangan dunia selama berabad-abad.'],
  ['id-arsitektur', 'Arsitektur Rumah Adat', 'Indonesia', 'Rumah Gadang beratap gonjong, Tongkonan di Toraja, hingga Joglo Jawa dirancang cerdas agar tahan gempa sekaligus sejuk di iklim tropis.'],
  ['id-angklung', 'Harmoni Angklung & Gamelan', 'Indonesia', 'Alat musik bambu angklung mengajarkan kerja sama tim yang sempurna karena satu nada indah hanya lahir ketika setiap pemain membunyikan bagiannya tepat waktu.'],
  ['id-literasi', 'Gerakan Literasi Nasional', 'Indonesia', 'Taman bacaan masyarakat dan perpustakaan keliling di desa terpencil terus menyalakan api pengetahuan agar generasi muda gemar membaca dan menulis.'],
  ['id-maritim', 'Poros Maritim & Laut Tropis', 'Indonesia', 'Sebagai negara kepulauan terbesar, kekayaan terumbu karang dan jalur pelayaran Indonesia memegang peran penting bagi perdagangan serta ekologi laut dunia.'],
  ['id-pasar', 'Kehangatan Pasar Tradisional', 'Indonesia', 'Di pagi buta, pasar tradisional hidup oleh sapaan hangat pedagang dan pembeli, aroma sayur segar, serta kue basah yang dibungkus daun pisang.'],
  ['id-musik-daerah', 'Ragam Musik & Tari Tradisi', 'Indonesia', 'Tari Saman dari Aceh, Kecak dari Bali, dan Reog Ponorogo menampilkan perpaduan gerak ritmis yang memukau panggung seni mancanegara.'],
  ['id-jakarta', 'Dinamika Kota Metropolitan', 'Indonesia', 'Jakarta bergerak cepat dari pagi hingga malam dengan gedung pencakar langit, pusat bisnis modern, dan ruang publik hijau yang terus diperluas bagi warganya.'],
  ['id-keberagaman', 'Bhinneka Tunggal Ika', 'Indonesia', 'Perbedaan bahasa daerah, adat istiadat, dan keyakinan justru merajut kekuatan sosial yang menjadikan Indonesia unik, toleran, dan penuh warna.'],

  // 3. Luar Negeri & Dunia (16)
  ['world-tokyo', 'Tokyo & Budaya Tepat Waktu', 'Luar Negeri', 'Di Tokyo, jadwal kereta dihitung hingga hitungan detik sementara kedai ramen kecil berdampingan harmonis dengan menara teknologi super modern.'],
  ['world-paris', 'Paris Kota Seni & Kafe', 'Luar Negeri', 'Menyusuri tepian Sungai Seine di Paris menawarkan pemandangan museum klasik, toko buku tua, dan aroma roti croissant hangat dari sudut jalan.'],
  ['world-swiss', 'Swiss & Kereta Pegunungan', 'Luar Negeri', 'Pegunungan Alpen di Swiss terkenal dengan danau sebening kaca, desa tenang di lembah hijau, serta jalur kereta panorama yang menembus salju abadi.'],
  ['world-seoul', 'Seoul Pusat Inovasi & Pop', 'Luar Negeri', 'Seoul memadukan istana kerajaan kuno di tengah kota dengan jaringan internet tercepat, desain kafe estetik, dan industri kreatif yang mendunia.'],
  ['world-london', 'London & Sejarah Underground', 'Luar Negeri', 'Bus merah tingkat dua dan jaringan kereta bawah tanah tertua di dunia menjadi ikon mobilitas London di tengah taman kota yang luas dan asri.'],
  ['world-silicon', 'Silicon Valley & Startup', 'Luar Negeri', 'Kawasan lembah teknologi di California mempertemukan insinyur perangkat lunak, peneliti kecerdasan buatan, dan pendiri startup dari berbagai penjuru bumi.'],
  ['world-istanbul', 'Istanbul Jembatan Dua Benua', 'Luar Negeri', 'Selat Bosphorus membelah Istanbul antara Asia dan Eropa, menghadirkan perpaduan kubah masjid megah, bazar rempah, dan kapal feri yang melintas setiap jam.'],
  ['world-singapore', 'Singapura Kota Taman Hijau', 'Luar Negeri', 'Singapura membuktikan bahwa kota padat penduduk tetap dapat terasa rindang dengan taman vertikal, trotoar nyaman, dan transportasi publik yang sangat rapi.'],
  ['world-amsterdam', 'Amsterdam Kota Sepeda & Kanal', 'Luar Negeri', 'Di Amsterdam, jalur sepeda lebih ramai daripada mobil pribadi; jembatan batu melintasi kanal tenang yang dikelilingi deretan rumah bergaya klasik.'],
  ['world-nordic', 'Skandinavia & Keseimbangan Hidup', 'Luar Negeri', 'Negara-negara Nordik seperti Norwegia, Swedia, dan Denmark dikenal dengan konsep keseimbangan kerja, desain minimalis, dan energi bersih ramah lingkungan.'],
  ['world-kyoto', 'Kyoto Kota Seribu Kuil', 'Luar Negeri', 'Berjalan di distrik Gion Kyoto saat musim gugur memanjakan mata dengan daun maple merah menyala, rumah kayu tradisional, dan upacara minum teh yang hening.'],
  ['world-newyork', 'New York & Ritme Manhattan', 'Luar Negeri', 'Dari gedung pencakar langit Manhattan hingga hamparan hijau Central Park, New York selalu berdenyut oleh pertunjukan seni, keuangan global, dan ragam kuliner dunia.'],
  ['world-dubai', 'Dubai Arsitektur Masa Depan', 'Luar Negeri', 'Berdiri di tepi gurun, Dubai menjelma menjadi pusat penerbangan internasional dengan bangunan pencakar langit futuristik dan pelabuhan dagang modern.'],
  ['world-germany', 'Jerman & Rekayasa Presisi', 'Luar Negeri', 'Industri teknik Jerman mengutamakan ketelitian tinggi, sistem transportasi kereta cepat antar kota, serta tradisi riset ilmiah yang kuat.'],
  ['world-egypt', 'Mesir & Peradaban Sungai Nil', 'Luar Negeri', 'Piramida Giza berdiri megah sebagai saksi kejeniusan arsitektur kuno di sepanjang aliran Sungai Nil yang menghidupi jutaan penduduk selama ribuan tahun.'],
  ['world-melbourne', 'Melbourne Kota Kopi & Budaya', 'Luar Negeri', 'Gang seni mural di Melbourne dipenuhi kedai kopi spesialti, ruang kreatif independen, serta trem klasik yang melintasi pusat kota dengan santai.'],

  // 4. Wisata & Perjalanan (16)
  ['wis-raja-ampat', 'Raja Ampat Permata Timur', 'Wisata', 'Gugusan pulau karst hijau di Raja Ampat dikelilingi air laut pirus sebening kristal yang menjadi rumah bagi ribuan spesies ikan dan terumbu karang terbaik di bumi.'],
  ['wis-ubud', 'Ketenangan Ubud di Bali', 'Wisata', 'Hamparan sawah terasering Tegalalang dan udara pagi yang sejuk menjadikan Ubud tujuan favorit untuk memulihkan pikiran sambil menikmati seni lokal.'],
  ['wis-bromo', 'Matahari Terbit di Bromo', 'Wisata', 'Menunggu fajar di puncak Penanjakan Gunung Bromo menyuguhkan lautan pasir berkabut keemasan yang berpadu dengan siluet Gunung Semeru di kejauhan.'],
  ['wis-toba', 'Pesona Danau Toba & Samosir', 'Wisata', 'Danau vulkanik terbesar di Asia Tenggara ini menawarkan perbukitan hijau yang tenang, udara pegunungan segar, dan budaya Batak yang hangat di Pulau Samosir.'],
  ['wis-bajo', 'Labuan Bajo & Pulau Padar', 'Wisata', 'Mendaki bukit Pulau Padar saat senja memperlihatkan tiga teluk melengkung indah, sementara perairan Labuan Bajo menjadi gerbang menuju Taman Nasional Komodo.'],
  ['wis-borobudur', 'Kemegahan Candi Borobudur', 'Wisata', 'Relief batu dan stupa agung di Candi Borobudur tampak memukau saat kabut pagi perlahan terangkat di lembah Magelang yang dikelilingi gunung.'],
  ['wis-ijen', 'Api Biru Kawah Ijen', 'Wisata', 'Pendakian dini hari menuju puncak Kawah Ijen Banyuwangi terbayar oleh fenomena langka api biru serta danau belerang berwarna toska cerah.'],
  ['wis-derawan', 'Kepulauan Derawan Kalimantan', 'Wisata', 'Penyu hijau berenang bebas di sekitar dermaga kayu Derawan, sementara Pulau Kakaban menyimpan danau ubur-ubur tidak menyengat yang sangat unik.'],
  ['wis-wakatobi', 'Surga Bawah Laut Wakatobi', 'Wisata', 'Taman Nasional Wakatobi di Sulawesi Tenggara memikat penyelam dunia lewat dinding karang berwarna cerah dan kejernihan air yang luar biasa.'],
  ['wis-bandung', 'Wisata Jalan Braga Bandung', 'Wisata', 'Gedung bergaya art deco, galeri lukisan jalanan, dan deretan toko kue legendaris membuat Jalan Braga tetap hidup untuk berjalan kaki di akhir pekan.'],
  ['wis-malioboro', 'Kehangatan Malam Malioboro', 'Wisata', 'Lampu jalan klasik, alunan musisi angklung, dan pedagang kuliner lesehan menghadirkan suasana akrab yang selalu dirindukan wisatawan di Yogyakarta.'],
  ['wis-belitung', 'Batu Granit Pantai Belitung', 'Wisata', 'Bongkahan batu granit raksasa di Pantai Tanjung Tinggi berpadu harmonis dengan pasir putih halus dan air laut tenang berwarna biru kehijauan.'],
  ['wis-dieng', 'Negeri di Atas Awan Dieng', 'Wisata', 'Dataran Tinggi Dieng di Jawa Tengah menyuguhkan pemandangan telaga warna, kompleks candi tua, dan lautan awan dari Bukit Sikunir saat matahari terbit.'],
  ['wis-baluran', 'Savana Afrika di Baluran', 'Wisata', 'Hamparan padang rumput luas di Taman Nasional Baluran Situbondo memperlihatkan kawanan rusa dan banteng liar berlatar gagahnya Gunung Baluran.'],
  ['wis-kotatua', 'Jejak Sejarah Kota Tua', 'Wisata', 'Bersepeda ontel mengelilingi lapangan berbatu Kota Tua Jakarta mengajak pengunjung mengenal arsitektur museum bersejarah di akhir pekan.'],
  ['wis-tips', 'Tips Perjalanan Nyaman', 'Wisata', 'Siapkan salinan dokumen digital, bawa botol minum lipat, pesan tiket lebih awal, dan sisakan ruang di koper agar perjalanan tetap ringan tanpa stres.'],

  // 5. KRL & Transportasi (14)
  ['krl-commuter', 'KRL Commuter Line Jabodetabek', 'KRL & Transportasi', 'Setiap hari ratusan ribu penumpang mengandalkan KRL Commuter Line yang menghubungkan Bogor, Bekasi, Tangerang, Serpong, hingga pusat perkantoran Jakarta dengan tarif terjangkau.'],
  ['krl-manggarai', 'Stasiun Sentral Manggarai', 'KRL & Transportasi', 'Stasiun Manggarai menjadi titik transit tersibuk tempat penumpang berpindah jalur antar peron bertingkat menuju Tanah Abang, Bekasi, maupun Jakarta Kota.'],
  ['krl-bogor', 'Lintas Pagi Bogor–Jakarta Kota', 'KRL & Transportasi', 'Dari udara sejuk Stasiun Bogor hingga hiruk pikuk Stasiun Juanda dan Gondangdia, rangkaian gerbong KRL membawa semangat pekerja dan mahasiswa sejak subuh.'],
  ['krl-etika', 'Etika Nyaman di Dalam KRL', 'KRL & Transportasi', 'Dahulukan penumpang yang turun sebelum masuk gerbong, lepas tas ransel ke depan saat padat, dan berikan kursi prioritas kepada lansia, ibu hamil, serta difabel.'],
  ['krl-tap', 'Kartu Multi Trip & Tap Cepat', 'KRL & Transportasi', 'Menyiapkan kartu uang elektronik sebelum mendekati gerbang tap masuk membantu antrean stasiun bergerak lebih lancar tanpa menumpuk di pintu peron.'],
  ['krl-senja', 'Menikmati Senja dari Jendela KRL', 'KRL & Transportasi', 'Saat kereta melaju pulang di sore hari, cahaya senja jingga menembus kaca jendela, menemani penumpang yang membaca buku atau mendengarkan musik tenang.'],
  ['krl-mrt', 'MRT Jakarta Bawah Tanah', 'KRL & Transportasi', 'Ratangga meluncur halus di terowongan bawah tanah dari Lebak Bulus menuju Bundaran HI hanya dalam tiga puluh menit, bebas dari kemacetan jalan raya.'],
  ['krl-whoosh', 'Kereta Cepat Whoosh Jakarta–Bandung', 'KRL & Transportasi', 'Melaju hingga tiga ratus lima puluh kilometer per jam, kereta cepat Whoosh memangkas waktu tempuh Halim ke Padalarang menjadi sekitar setengah jam saja.'],
  ['krl-lrt', 'LRT Jabodebek Tanpa Masinis', 'KRL & Transportasi', 'Melintasi jalur layang modern, LRT Jabodebek beroperasi otomatis untuk melayani komuter dari Cibubur dan Bekasi Timur menuju kawasan Dukuh Atas.'],
  ['krl-kai', 'Kereta Api Jarak Jauh Eksekutif', 'KRL & Transportasi', 'Perjalanan kereta api lintas Jawa menawarkan pemandangan sawah hijau, jembatan sungai panjang, serta kenyamanan kursi lega dari Gambir menuju Yogyakarta dan Surabaya.'],
  ['krl-shinkansen', 'Shinkansen Ketepatan Waktu Jepang', 'KRL & Transportasi', 'Sejak diperkenalkan pada tahun seribu sembilan ratus enam puluh empat, kereta peluru Shinkansen terkenal dengan keselamatan tinggi serta ketepatan jadwal luar biasa.'],
  ['krl-integrasi', 'Integrasi Transportasi Publik', 'KRL & Transportasi', 'Jembatan penyeberangan terintegrasi di Dukuh Atas dan CSW memudahkan warga berpindah mulus antara KRL, MRT, LRT, dan bus TransJakarta dalam satu kawasan.'],
  ['krl-commuter-malam', 'Rangkaian Terakhir Tengah Malam', 'KRL & Transportasi', 'Di gerbong yang mulai lengang menjelang tengah malam, suara pengumuman stasiun berikutnya terdengar jelas mengantar para pekerja lembur kembali ke rumah.'],
  ['krl-sepeda', 'Sepeda Lipat di Kereta Komuter', 'KRL & Transportasi', 'Banyak komuter menggabungkan sepeda lipat dengan perjalanan KRL agar jarak dari stasiun menuju kantor dapat ditempuh sehat, hemat, dan bebas macet.'],

  // 6. IT, Coding & Teknologi (18)
  ['it-ai', 'Kecerdasan Buatan & Produktivitas', 'IT & Teknologi', 'Model kecerdasan buatan modern membantu pengembang menulis dokumentasi, menganalisis pola data besar, serta mempercepat riset tanpa menggantikan nalar kritis manusia.'],
  ['it-lazy-loading', 'Teknik Lazy Loading di Web', 'IT & Teknologi', 'Lazy loading menunda pemuatan gambar, skrip, dan modul besar hingga benar-benar dibutuhkan pengguna sehingga halaman terbuka seketika tanpa membebani memori.'],
  ['it-zerolag', 'Optimasi Zero-Lag 60 hingga 120 FPS', 'IT & Teknologi', 'Menghindari layout thrashing dengan memisahkan fase baca dan tulis DOM serta mengandalkan animasi GPU transform membuat antarmuka terasa sangat responsif.'],
  ['it-cybersec', 'Keamanan Siber & Enkripsi', 'IT & Teknologi', 'Gunakan kata sandi unik di setiap akun, aktifkan autentikasi dua faktor, serta pastikan komunikasi server selalu terlindungi protokol HTTPS dan enkripsi modern.'],
  ['it-cloud', 'Arsitektur Cloud & Container', 'IT & Teknologi', 'Docker dan orkestrasi kontainer memudahkan tim perangkat lunak mengemas aplikasi beserta dependensinya agar berjalan konsisten di laptop maupun server produksi.'],
  ['it-linux', 'Produktivitas Terminal & Linux', 'IT & Teknologi', 'Menguasai perintah dasar shell seperti grep, awk, ssh, dan skrip otomasi mampu menghemat berjam-jam pekerjaan administrasi server setiap minggu.'],
  ['it-uiux', 'Prinsip Desain UI/UX Berkelas', 'IT & Teknologi', 'Antarmuka yang berkelas mengutamakan hirarki visual yang jelas, ruang kosong yang lega, kontras teks yang nyaman dibaca, serta umpan balik interaksi yang cepat.'],
  ['it-sql', 'Database Relasional & Indeks SQL', 'IT & Teknologi', 'Merancang skema tabel yang rapi dan menambahkan indeks pada kolom pencarian yang tepat menjaga kueri basis data tetap selesai dalam hitungan milidetik.'],
  ['it-network', 'Cara Kerja DNS & Protokol HTTP', 'IT & Teknologi', 'Setiap kali Anda mengetik alamat situs, sistem DNS menerjemahkan nama domain menjadi alamat IP lalu browser bertukar paket data terenkripsi dengan server.'],
  ['it-git', 'Version Control dengan Git', 'IT & Teknologi', 'Commit kecil yang deskriptif, cabang fitur yang terisolasi, dan peninjauan kode yang teliti membuat kolaborasi puluhan programmer tetap rapi tanpa konflik fatal.'],
  ['it-js', 'JavaScript Modern & Asynchronous', 'IT & Teknologi', 'Penggunaan modul ES, async await, dan event loop yang bersih memungkinkan aplikasi web menjalankan proses jaringan di latar belakang tanpa membekukan layar.'],
  ['it-php', 'Backend PHP & API Cepat', 'IT & Teknologi', 'PHP modern mendukung tipe data ketat, pemrosesan JSON berkinerja tinggi, dan integrasi basis data yang andal untuk membangun layanan web skala produksi.'],
  ['it-python', 'Python untuk Data & Otomasi', 'IT & Teknologi', 'Sintaks Python yang ringkas dan mudah dibaca menjadikannya bahasa favorit untuk analisis statistik, pemrosesan berkas otomatis, serta pelatihan model machine learning.'],
  ['it-pwa', 'Progressive Web App (PWA)', 'IT & Teknologi', 'Dengan manifest dan Service Worker, situs web dapat dipasang seperti aplikasi native di Windows maupun Android serta tetap bekerja lancar saat offline.'],
  ['it-testing', 'Pengujian Otomatis & Kualitas Kode', 'IT & Teknologi', 'Unit test dan end-to-end test mendeteksi regresi lebih dini sebelum kode dirilis sehingga pengguna akhir terhindar dari bug yang mengganggu.'],
  ['it-hardware', 'Merakit PC & Memilih NVMe SSD', 'IT & Teknologi', 'Pemilihan SSD NVMe berkecepatan tinggi, kapasitas RAM yang lega, dan aliran udara casing yang baik menentukan kelancaran komputer dalam jangka panjang.'],
  ['it-iot', 'Internet of Things di Rumah Pintar', 'IT & Teknologi', 'Sensor suhu, lampu otomatis, dan pengukur daya pintar saling terhubung melalui jaringan lokal untuk menghemat energi serta meningkatkan kenyamanan rumah.'],
  ['it-privacy', 'Privasi Data & Penyimpanan Lokal', 'IT & Teknologi', 'Menyimpan preferensi pengguna secara aman di IndexedDB perangkat memberi kendali penuh atas data pribadi tanpa harus terus mengirimnya ke server pihak ketiga.'],

  // 7. Sains, Bisnis & Produktivitas (12)
  ['prod-10jari', 'Teknik Mengetik Sepuluh Jari', 'Sains & Produktif', 'Letakkan jari telunjuk pada tombol F dan J yang memiliki tonjolan kecil, lalu latih memori otot setiap hari agar mata fokus ke layar bukan ke papan ketik.'],
  ['prod-pomodoro', 'Metode Fokus Pomodoro', 'Sains & Produktif', 'Bekerja penuh konsentrasi selama dua puluh lima menit lalu beristirahat lima menit membantu otak menjaga ketajaman tanpa kelelahan mental berlebih.'],
  ['prod-ergonomi', 'Ergonomi Kerja yang Sehat', 'Sains & Produktif', 'Atur ketinggian layar sejajar pandangan mata, jaga posisi punggung tegak santai, dan hindari menekuk pergelangan tangan terlalu tinggi saat mengetik lama.'],
  ['prod-astronomi', 'Misteri Tata Surya & Bintang', 'Sains & Produktif', 'Cahaya dari matahari menempuh waktu sekitar delapan menit dua puluh detik untuk sampai ke bumi, sementara bintang terjauh mengirim cahaya dari masa lampau.'],
  ['prod-energi', 'Energi Surya & Masa Depan Hijau', 'Sains & Produktif', 'Panel surya modern dan baterai penyimpanan berkapasitas tinggi membuka peluang bagi rumah serta gedung perkantoran menghasilkan listrik bersih secara mandiri.'],
  ['prod-habit', 'Kekuatan Kebiasaan Kecil', 'Sains & Produktif', 'Latihan mengetik sepuluh menit setiap pagi jauh lebih efektif membangun kecepatan stabil daripada berlatih tiga jam penuh hanya sekali dalam sebulan.'],
  ['prod-komunikasi', 'Komunikasi Bisnis yang Jelas', 'Sains & Produktif', 'Email atau pesan kerja yang ringkas, langsung pada inti tujuan, dan sopan menghemat waktu seluruh tim serta mempercepat pengambilan keputusan.'],
  ['prod-keuangan', 'Manajemen Keuangan Pribadi', 'Sains & Produktif', 'Mencatat arus kas harian, menyisihkan dana darurat sebelum belanja konsumtif, dan berinvestasi secara terukur memberi ketenangan finansial jangka panjang.'],
  ['prod-literasi-dig', 'Literasi Digital & Cek Fakta', 'Sains & Produktif', 'Sebelum membagikan informasi di media sosial, luangkan waktu sejenak untuk memeriksa sumber asli, tanggal terbit, dan konteks berita secara objektif.'],
  ['prod-tidur', 'Kualitas Tidur & Daya Ingat', 'Sains & Produktif', 'Tidur malam yang cukup memperkuat konsolidasi memori motorik sehingga keterampilan baru seperti mengetik cepat atau bermain musik terasa lebih lancar esok hari.'],
  ['prod-minimalis', 'Minimalisme Ruang Kerja', 'Sains & Produktif', 'Meja kerja yang bersih dari tumpukan kabel dan barang tidak perlu menciptakan ketenangan visual agar pikiran lebih mudah masuk ke kondisi fokus mendalam.'],
  ['prod-baca-cepat', 'Kebiasaan Membaca Aktif', 'Sains & Produktif', 'Membaca sambil menandai gagasan utama dan menuliskannya kembali dengan kata-kata sendiri membuat pemahaman bertahan jauh lebih lama.']
];

let cachedTopics = null;
export function getAllTopics() {
  if (!cachedTopics) {
    cachedTopics = RAW_TOPICS.map(([id, title, category, text]) => ({ id, title, category, text }));
  }
  return cachedTopics;
}

export function getTopicById(id) {
  const list = getAllTopics();
  return list.find((t) => t.id === id) || list[0];
}

export function getRandomTopic(category = 'Semua', excludeId = '') {
  const list = getAllTopics().filter((t) => (category === 'Semua' || t.category === category) && t.id !== excludeId);
  const pool = list.length ? list : getAllTopics();
  return pool[Math.floor(Math.random() * pool.length)];
}

export function renderTopicsModal({ container, activeTopicId, initialCategory = 'Semua', onSelectTopic }) {
  let selectedCat = TOPIC_CATEGORIES.includes(initialCategory) ? initialCategory : 'Semua';
  let searchQ = '';
  let observer = null;

  container.innerHTML = `
    <div class="studio-toolbar">
      <input type="search" id="topic-search" class="input-field" style="flex:1;min-width:200px" placeholder="Cari dari 110+ topik (misal: KRL, Lirik, Bali, AI, Tokyo, Kopi...)">
      <button class="btn-primary" id="btn-random-topic">🎲 Acak Topik</button>
      <span style="font-size:0.78rem;color:var(--sub)" id="topic-count"></span>
    </div>
    <div class="cat-pills" id="topic-cats"></div>
    <div class="themes-grid" id="topics-grid" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))"></div>
    <div id="topics-sentinel" style="height:16px"></div>
  `;

  const catsEl = container.querySelector('#topic-cats');
  TOPIC_CATEGORIES.forEach((cat) => {
    const b = document.createElement('button');
    b.className = 'cat-pill' + (selectedCat === cat ? ' active' : '');
    b.textContent = cat;
    b.onclick = () => {
      selectedCat = cat;
      catsEl.querySelectorAll('.cat-pill').forEach((x) => x.classList.toggle('active', x === b));
      drawGrid();
    };
    catsEl.appendChild(b);
  });

  const searchInp = container.querySelector('#topic-search');
  searchInp.addEventListener('input', () => {
    searchQ = searchInp.value.trim().toLowerCase();
    drawGrid();
  });

  container.querySelector('#btn-random-topic').onclick = () => {
    const pick = getRandomTopic(selectedCat, activeTopicId);
    onSelectTopic(pick);
  };

  function getFiltered() {
    return getAllTopics().filter((t) => {
      const okCat = selectedCat === 'Semua' || t.category === selectedCat;
      const okQ = !searchQ || t.title.toLowerCase().includes(searchQ) || t.category.toLowerCase().includes(searchQ) || t.text.toLowerCase().includes(searchQ);
      return okCat && okQ;
    });
  }

  function drawGrid() {
    if (observer) observer.disconnect();
    const grid = container.querySelector('#topics-grid');
    const sentinel = container.querySelector('#topics-sentinel');
    const list = getFiltered();
    container.querySelector('#topic-count').textContent = `${list.length} topik`;
    grid.textContent = '';

    if (!list.length) {
      grid.innerHTML = `<p style="color:var(--sub);grid-column:1/-1">Tidak ada topik yang cocok.</p>`;
      return;
    }

    let rendered = 0;
    const BATCH = 20;
    const appendBatch = () => {
      if (rendered >= list.length) return;
      const frag = document.createDocumentFragment();
      const end = Math.min(list.length, rendered + BATCH);
      for (let i = rendered; i < end; i++) {
        const t = list[i];
        const card = document.createElement('button');
        card.className = 'theme-card' + (activeTopicId === t.id ? ' active' : '');
        card.style.background = 'var(--surface)';
        card.style.color = 'var(--text)';
        card.style.minHeight = '106px';
        const wordCount = t.text.split(/\s+/).length;
        card.innerHTML = `
          <div style="display:flex;justify-content:space-between;gap:6px;align-items:center;width:100%">
            <span class="theme-card-cat" style="color:var(--accent);opacity:1;font-weight:700">${escapeHtml(t.category)}</span>
            <span style="font-size:0.68rem;color:var(--sub)">${wordCount} kata</span>
          </div>
          <span class="theme-card-name" style="white-space:normal;line-height:1.25">${escapeHtml(t.title)}</span>
          <span style="font-size:0.74rem;color:var(--sub);line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${escapeHtml(t.text)}</span>
        `;
        card.onclick = () => onSelectTopic(t);
        frag.appendChild(card);
      }
      grid.appendChild(frag);
      rendered = end;
    };

    appendBatch();
    observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) appendBatch();
    }, { root: container.closest('.modal-body'), rootMargin: '160px' });
    observer.observe(sentinel);
  }

  drawGrid();
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
