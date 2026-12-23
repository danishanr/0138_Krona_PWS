const idParam = (description) => ({
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'integer', minimum: 1 },
  description,
});

const dateQueryParams = (format, exampleStart, exampleEnd) => [
  {
    name: 'startDate',
    in: 'query',
    schema: { type: 'string', format, example: exampleStart },
    description: `Batas awal tanggal (${format === 'date' ? 'YYYY-MM-DD' : 'ISO8601'})`,
  },
  {
    name: 'endDate',
    in: 'query',
    schema: { type: 'string', format, example: exampleEnd },
    description: `Batas akhir tanggal (${format === 'date' ? 'YYYY-MM-DD' : 'ISO8601'})`,
  },
];

const listResponse = (description, itemRef) => ({
  description,
  content: {
    'application/json': {
      schema: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string' },
          data: { type: 'array', items: { $ref: itemRef } },
          meta: { $ref: '#/components/schemas/PaginationMeta' },
        },
      },
    },
  },
});

const itemResponse = (description, itemRef) => ({
  description,
  content: {
    'application/json': {
      schema: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string' },
          data: { $ref: itemRef },
        },
      },
    },
  },
});

const messageResponse = (description, example) => ({
  description,
  content: {
    'application/json': {
      schema: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example },
        },
      },
    },
  },
});

const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Krona REST API',
    version: '1.0.0',
    description:
      'Dokumentasi REST API untuk aplikasi pemantauan kesehatan **Krona** (PWS). ' +
      'Seluruh endpoint fitur utama dilindungi Bearer JWT access token (15 menit) dengan isolasi kepemilikan per akun.',
  },
  servers: [
    {
      url: '/api',
      description: 'Server aktif (otomatis mengikuti domain lokal maupun Vercel)',
    },
  ],
  tags: [
    { name: 'Health', description: 'Status ketersediaan server' },
    { name: 'Auth', description: 'Registrasi, login, refresh token, logout, dan profil' },
    { name: 'Tekanan Darah', description: 'Pencatatan dan statistik tekanan darah' },
    { name: 'Gejala', description: 'Pencatatan gejala yang dirasakan pengguna' },
    { name: 'Kontrol Dokter', description: 'Riwayat kontrol dokter beserta target tekanan darah' },
    { name: 'Obat', description: 'Daftar obat yang terhubung ke catatan kontrol dokter' },
    { name: 'Gaya Hidup', description: 'Catatan aktivitas fisik, pola makan, tidur, dan lainnya' },
  ],
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Cek status API',
        responses: {
          200: {
            description: 'Server berjalan normal',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string', example: 'Krona API berjalan' },
                    timestamp: { type: 'string', format: 'date-time' },
                  },
                },
              },
            },
          },
        },
      },
    },

    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Registrasi akun pengguna baru',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nama', 'email', 'password'],
                properties: {
                  nama: { type: 'string', minLength: 2, maxLength: 100, example: 'Minji Kim' },
                  email: { type: 'string', format: 'email', maxLength: 150, example: 'minji@example.com' },
                  password: { type: 'string', minLength: 8, maxLength: 72, example: 'Password123!' },
                },
              },
            },
          },
        },
        responses: {
          201: itemResponse('Registrasi berhasil', '#/components/schemas/UserBasic'),
          400: { $ref: '#/components/responses/ValidationError' },
          409: { $ref: '#/components/responses/Conflict' },
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login dan dapatkan accessToken serta refreshToken',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email', example: 'minji@example.com' },
                  password: { type: 'string', example: 'Password123!' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Login berhasil',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string', example: 'Login berhasil.' },
                    data: {
                      type: 'object',
                      properties: {
                        user: { $ref: '#/components/schemas/UserBasic' },
                        accessToken: { type: 'string' },
                        refreshToken: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Tukar refreshToken menjadi accessToken baru',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['refreshToken'],
                properties: {
                  refreshToken: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Access token berhasil diperbarui',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string', example: 'Access token berhasil diperbarui.' },
                    data: {
                      type: 'object',
                      properties: {
                        accessToken: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Logout pengguna (hapus token di sisi client)',
        responses: {
          200: messageResponse(
            'Logout berhasil',
            'Logout berhasil. Silakan hapus accessToken dan refreshToken di sisi client.'
          ),
        },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Ambil profil pengguna yang sedang login',
        security: [{ BearerAuth: [] }],
        responses: {
          200: itemResponse('Profil berhasil diambil', '#/components/schemas/User'),
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    '/blood-pressures': {
      get: {
        tags: ['Tekanan Darah'],
        summary: 'Daftar catatan tekanan darah milik pengguna',
        security: [{ BearerAuth: [] }],
        parameters: [
          { $ref: '#/components/parameters/Page' },
          { $ref: '#/components/parameters/Limit' },
          { $ref: '#/components/parameters/Search' },
          ...dateQueryParams('date-time', '2026-12-01', '2026-12-31'),
        ],
        responses: {
          200: listResponse('Data tekanan darah berhasil diambil', '#/components/schemas/TekananDarah'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Tekanan Darah'],
        summary: 'Tambah catatan tekanan darah baru',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/TekananDarahInput' },
            },
          },
        },
        responses: {
          201: itemResponse('Data tekanan darah berhasil ditambahkan', '#/components/schemas/TekananDarah'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/blood-pressures/stats': {
      get: {
        tags: ['Tekanan Darah'],
        summary: 'Statistik rata-rata, min, max, dan data terbaru tekanan darah',
        security: [{ BearerAuth: [] }],
        parameters: dateQueryParams('date-time', '2026-12-01', '2026-12-31'),
        responses: {
          200: itemResponse('Statistik berhasil diambil', '#/components/schemas/TekananDarahStats'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/blood-pressures/{id}': {
      get: {
        tags: ['Tekanan Darah'],
        summary: 'Detail catatan tekanan darah',
        security: [{ BearerAuth: [] }],
        parameters: [idParam('ID pengukuran tekanan darah')],
        responses: {
          200: itemResponse('Detail tekanan darah berhasil diambil', '#/components/schemas/TekananDarah'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      put: {
        tags: ['Tekanan Darah'],
        summary: 'Perbarui catatan tekanan darah',
        security: [{ BearerAuth: [] }],
        parameters: [idParam('ID pengukuran tekanan darah')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/TekananDarahUpdate' },
            },
          },
        },
        responses: {
          200: itemResponse('Data tekanan darah berhasil diperbarui', '#/components/schemas/TekananDarah'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      delete: {
        tags: ['Tekanan Darah'],
        summary: 'Hapus catatan tekanan darah',
        security: [{ BearerAuth: [] }],
        parameters: [idParam('ID pengukuran tekanan darah')],
        responses: {
          200: messageResponse('Berhasil dihapus', 'Data tekanan darah berhasil dihapus.'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    '/symptoms': {
      get: {
        tags: ['Gejala'],
        summary: 'Daftar catatan gejala milik pengguna',
        security: [{ BearerAuth: [] }],
        parameters: [
          { $ref: '#/components/parameters/Page' },
          { $ref: '#/components/parameters/Limit' },
          { $ref: '#/components/parameters/Search' },
          {
            name: 'tingkat_keparahan',
            in: 'query',
            schema: { type: 'string', enum: ['ringan', 'sedang', 'berat'] },
          },
          ...dateQueryParams('date-time', '2026-12-01', '2026-12-31'),
        ],
        responses: {
          200: listResponse('Data gejala berhasil diambil', '#/components/schemas/Gejala'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Gejala'],
        summary: 'Tambah catatan gejala baru',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/GejalaInput' },
            },
          },
        },
        responses: {
          201: itemResponse('Data gejala berhasil ditambahkan', '#/components/schemas/Gejala'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/symptoms/{id}': {
      get: {
        tags: ['Gejala'],
        summary: 'Detail catatan gejala',
        security: [{ BearerAuth: [] }],
        parameters: [idParam('ID gejala')],
        responses: {
          200: itemResponse('Detail gejala berhasil diambil', '#/components/schemas/Gejala'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      put: {
        tags: ['Gejala'],
        summary: 'Perbarui catatan gejala',
        security: [{ BearerAuth: [] }],
        parameters: [idParam('ID gejala')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/GejalaUpdate' },
            },
          },
        },
        responses: {
          200: itemResponse('Data gejala berhasil diperbarui', '#/components/schemas/Gejala'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      delete: {
        tags: ['Gejala'],
        summary: 'Hapus catatan gejala',
        security: [{ BearerAuth: [] }],
        parameters: [idParam('ID gejala')],
        responses: {
          200: messageResponse('Berhasil dihapus', 'Data gejala berhasil dihapus.'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    '/doctor-visits': {
      get: {
        tags: ['Kontrol Dokter'],
        summary: 'Daftar riwayat kontrol dokter milik pengguna',
        security: [{ BearerAuth: [] }],
        parameters: [
          { $ref: '#/components/parameters/Page' },
          { $ref: '#/components/parameters/Limit' },
          { $ref: '#/components/parameters/Search' },
          ...dateQueryParams('date', '2026-12-01', '2026-12-31'),
        ],
        responses: {
          200: listResponse('Data kontrol dokter berhasil diambil', '#/components/schemas/KontrolDokter'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Kontrol Dokter'],
        summary: 'Tambah catatan kontrol dokter baru',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/KontrolDokterInput' },
            },
          },
        },
        responses: {
          201: itemResponse('Data kontrol dokter berhasil ditambahkan', '#/components/schemas/KontrolDokter'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/doctor-visits/{id}': {
      get: {
        tags: ['Kontrol Dokter'],
        summary: 'Detail kontrol dokter beserta daftar obat terkait',
        security: [{ BearerAuth: [] }],
        parameters: [idParam('ID kontrol dokter')],
        responses: {
          200: itemResponse('Detail kontrol dokter berhasil diambil', '#/components/schemas/KontrolDokterDetail'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      put: {
        tags: ['Kontrol Dokter'],
        summary: 'Perbarui catatan kontrol dokter',
        security: [{ BearerAuth: [] }],
        parameters: [idParam('ID kontrol dokter')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/KontrolDokterUpdate' },
            },
          },
        },
        responses: {
          200: itemResponse('Data kontrol dokter berhasil diperbarui', '#/components/schemas/KontrolDokter'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      delete: {
        tags: ['Kontrol Dokter'],
        summary: 'Hapus kontrol dokter (ditolak 409 jika masih ada obat terkait)',
        security: [{ BearerAuth: [] }],
        parameters: [idParam('ID kontrol dokter')],
        responses: {
          200: messageResponse('Berhasil dihapus', 'Data kontrol dokter berhasil dihapus.'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
          409: { $ref: '#/components/responses/Conflict' },
        },
      },
    },

    '/medicines': {
      get: {
        tags: ['Obat'],
        summary: 'Daftar obat milik pengguna',
        security: [{ BearerAuth: [] }],
        parameters: [
          { $ref: '#/components/parameters/Page' },
          { $ref: '#/components/parameters/Limit' },
          { $ref: '#/components/parameters/Search' },
          {
            name: 'status',
            in: 'query',
            schema: { type: 'string', enum: ['aktif', 'selesai', 'dihentikan'] },
          },
          {
            name: 'id_kontrol',
            in: 'query',
            schema: { type: 'integer', minimum: 1 },
            description: 'Filter obat berdasarkan ID kontrol dokter',
          },
        ],
        responses: {
          200: listResponse('Data obat berhasil diambil', '#/components/schemas/ObatWithVisit'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Obat'],
        summary: 'Tambah obat baru (harus terhubung ke id_kontrol milik pengguna)',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ObatInput' },
            },
          },
        },
        responses: {
          201: itemResponse('Data obat berhasil ditambahkan', '#/components/schemas/Obat'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
    '/medicines/{id}': {
      get: {
        tags: ['Obat'],
        summary: 'Detail obat',
        security: [{ BearerAuth: [] }],
        parameters: [idParam('ID obat')],
        responses: {
          200: itemResponse('Detail obat berhasil diambil', '#/components/schemas/ObatWithVisit'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      put: {
        tags: ['Obat'],
        summary: 'Perbarui data obat',
        security: [{ BearerAuth: [] }],
        parameters: [idParam('ID obat')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ObatUpdate' },
            },
          },
        },
        responses: {
          200: itemResponse('Data obat berhasil diperbarui', '#/components/schemas/ObatWithVisit'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      delete: {
        tags: ['Obat'],
        summary: 'Hapus data obat',
        security: [{ BearerAuth: [] }],
        parameters: [idParam('ID obat')],
        responses: {
          200: messageResponse('Berhasil dihapus', 'Data obat berhasil dihapus.'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    '/lifestyles': {
      get: {
        tags: ['Gaya Hidup'],
        summary: 'Daftar catatan gaya hidup milik pengguna',
        security: [{ BearerAuth: [] }],
        parameters: [
          { $ref: '#/components/parameters/Page' },
          { $ref: '#/components/parameters/Limit' },
          { $ref: '#/components/parameters/Search' },
          {
            name: 'kategori',
            in: 'query',
            schema: { type: 'string', enum: ['aktivitas_fisik', 'pola_makan', 'tidur', 'lainnya'] },
          },
          ...dateQueryParams('date-time', '2026-12-01', '2026-12-31'),
        ],
        responses: {
          200: listResponse('Data gaya hidup berhasil diambil', '#/components/schemas/GayaHidup'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Gaya Hidup'],
        summary: 'Tambah catatan gaya hidup baru',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/GayaHidupInput' },
            },
          },
        },
        responses: {
          201: itemResponse('Data gaya hidup berhasil ditambahkan', '#/components/schemas/GayaHidup'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/lifestyles/{id}': {
      get: {
        tags: ['Gaya Hidup'],
        summary: 'Detail catatan gaya hidup',
        security: [{ BearerAuth: [] }],
        parameters: [idParam('ID gaya hidup')],
        responses: {
          200: itemResponse('Detail gaya hidup berhasil diambil', '#/components/schemas/GayaHidup'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      put: {
        tags: ['Gaya Hidup'],
        summary: 'Perbarui catatan gaya hidup',
        security: [{ BearerAuth: [] }],
        parameters: [idParam('ID gaya hidup')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/GayaHidupUpdate' },
            },
          },
        },
        responses: {
          200: itemResponse('Data gaya hidup berhasil diperbarui', '#/components/schemas/GayaHidup'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      delete: {
        tags: ['Gaya Hidup'],
        summary: 'Hapus catatan gaya hidup',
        security: [{ BearerAuth: [] }],
        parameters: [idParam('ID gaya hidup')],
        responses: {
          200: messageResponse('Berhasil dihapus', 'Data gaya hidup berhasil dihapus.'),
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Masukkan accessToken saja (tanpa awalan "Bearer ").',
      },
    },
    parameters: {
      Page: {
        name: 'page',
        in: 'query',
        schema: { type: 'integer', minimum: 1, default: 1 },
        description: 'Nomor halaman',
      },
      Limit: {
        name: 'limit',
        in: 'query',
        schema: { type: 'integer', minimum: 1, maximum: 100, default: 10 },
        description: 'Jumlah data per halaman (1–100)',
      },
      Search: {
        name: 'search',
        in: 'query',
        schema: { type: 'string', maxLength: 100 },
        description: 'Kata kunci pencarian',
      },
    },
    responses: {
      ValidationError: {
        description: 'Validasi request gagal atau aturan logika tidak terpenuhi',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
          },
        },
      },
      Unauthorized: {
        description: 'Token tidak ada, tidak valid, kedaluwarsa, atau kredensial salah',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
          },
        },
      },
      NotFound: {
        description: 'Data tidak ditemukan atau bukan milik pengguna',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
          },
        },
      },
      Conflict: {
        description: 'Konflik data (mis. email sudah terdaftar atau kontrol dokter masih memiliki obat)',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
          },
        },
      },
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Data tidak ditemukan.' },
        },
      },
      ValidationErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Validasi gagal' },
          errors: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      },
      PaginationMeta: {
        type: 'object',
        properties: {
          page: { type: 'integer', example: 1 },
          limit: { type: 'integer', example: 10 },
          total: { type: 'integer', example: 1 },
          totalPages: { type: 'integer', example: 1 },
        },
      },
      UserBasic: {
        type: 'object',
        properties: {
          id_user: { type: 'integer', example: 1 },
          nama: { type: 'string', example: 'Minji Kim' },
          email: { type: 'string', format: 'email', example: 'minji@example.com' },
        },
      },
      User: {
        allOf: [
          { $ref: '#/components/schemas/UserBasic' },
          {
            type: 'object',
            properties: {
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' },
            },
          },
        ],
      },
      TekananDarahInput: {
        type: 'object',
        required: ['sistolik', 'diastolik', 'waktu'],
        properties: {
          sistolik: { type: 'integer', minimum: 40, maximum: 300, example: 128 },
          diastolik: { type: 'integer', minimum: 30, maximum: 200, example: 82 },
          waktu: { type: 'string', format: 'date-time', example: '2026-12-23T08:00:00+07:00' },
          catatan: { type: 'string', nullable: true, maxLength: 2000, example: 'Pagi sebelum sarapan' },
        },
      },
      TekananDarahUpdate: {
        type: 'object',
        properties: {
          sistolik: { type: 'integer', minimum: 40, maximum: 300, example: 124 },
          diastolik: { type: 'integer', minimum: 30, maximum: 200, example: 78 },
          waktu: { type: 'string', format: 'date-time' },
          catatan: { type: 'string', nullable: true, maxLength: 2000, example: 'Diukur ulang setelah istirahat' },
        },
      },
      TekananDarah: {
        type: 'object',
        properties: {
          id_pengukuran: { type: 'integer', example: 1 },
          id_user: { type: 'integer', example: 1 },
          sistolik: { type: 'integer', example: 128 },
          diastolik: { type: 'integer', example: 82 },
          waktu: { type: 'string', format: 'date-time' },
          catatan: { type: 'string', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      TekananDarahStats: {
        type: 'object',
        properties: {
          total: { type: 'integer', example: 2 },
          sistolik: {
            type: 'object',
            properties: {
              rata_rata: { type: 'number', nullable: true, example: 126 },
              min: { type: 'integer', nullable: true, example: 124 },
              max: { type: 'integer', nullable: true, example: 128 },
            },
          },
          diastolik: {
            type: 'object',
            properties: {
              rata_rata: { type: 'number', nullable: true, example: 80 },
              min: { type: 'integer', nullable: true, example: 78 },
              max: { type: 'integer', nullable: true, example: 82 },
            },
          },
          terbaru: {
            nullable: true,
            allOf: [{ $ref: '#/components/schemas/TekananDarah' }],
          },
        },
      },
      GejalaInput: {
        type: 'object',
        required: ['nama_gejala', 'tingkat_keparahan', 'waktu'],
        properties: {
          nama_gejala: { type: 'string', maxLength: 100, example: 'Pusing ringan' },
          tingkat_keparahan: { type: 'string', enum: ['ringan', 'sedang', 'berat'], example: 'ringan' },
          waktu: { type: 'string', format: 'date-time', example: '2026-12-23T10:30:00+07:00' },
          catatan: { type: 'string', nullable: true, maxLength: 2000, example: 'Saat berdiri cepat' },
        },
      },
      GejalaUpdate: {
        type: 'object',
        properties: {
          nama_gejala: { type: 'string', maxLength: 100 },
          tingkat_keparahan: { type: 'string', enum: ['ringan', 'sedang', 'berat'], example: 'sedang' },
          waktu: { type: 'string', format: 'date-time' },
          catatan: { type: 'string', nullable: true, maxLength: 2000 },
        },
      },
      Gejala: {
        type: 'object',
        properties: {
          id_gejala: { type: 'integer', example: 1 },
          id_user: { type: 'integer', example: 1 },
          nama_gejala: { type: 'string', example: 'Pusing ringan' },
          tingkat_keparahan: { type: 'string', enum: ['ringan', 'sedang', 'berat'] },
          waktu: { type: 'string', format: 'date-time' },
          catatan: { type: 'string', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      KontrolDokterInput: {
        type: 'object',
        required: ['nama_dokter', 'tanggal'],
        properties: {
          nama_dokter: { type: 'string', maxLength: 100, example: 'dr. Andi Wijaya, Sp.PD' },
          tanggal: { type: 'string', format: 'date', example: '2026-12-16' },
          target_sistolik: { type: 'integer', nullable: true, minimum: 40, maximum: 300, example: 125 },
          target_diastolik: { type: 'integer', nullable: true, minimum: 30, maximum: 200, example: 80 },
          catatan: { type: 'string', nullable: true, maxLength: 2000, example: 'Kontrol rutin' },
        },
      },
      KontrolDokterUpdate: {
        type: 'object',
        properties: {
          nama_dokter: { type: 'string', maxLength: 100 },
          tanggal: { type: 'string', format: 'date' },
          target_sistolik: { type: 'integer', nullable: true, minimum: 40, maximum: 300 },
          target_diastolik: { type: 'integer', nullable: true, minimum: 30, maximum: 200 },
          catatan: { type: 'string', nullable: true, maxLength: 2000 },
        },
      },
      KontrolDokterSummary: {
        type: 'object',
        properties: {
          id_kontrol: { type: 'integer', example: 1 },
          nama_dokter: { type: 'string', example: 'dr. Andi Wijaya, Sp.PD' },
          tanggal: { type: 'string', format: 'date', example: '2026-12-16' },
        },
      },
      KontrolDokter: {
        type: 'object',
        properties: {
          id_kontrol: { type: 'integer', example: 1 },
          id_user: { type: 'integer', example: 1 },
          nama_dokter: { type: 'string', example: 'dr. Andi Wijaya, Sp.PD' },
          tanggal: { type: 'string', format: 'date', example: '2026-12-16' },
          target_sistolik: { type: 'integer', nullable: true, example: 125 },
          target_diastolik: { type: 'integer', nullable: true, example: 80 },
          catatan: { type: 'string', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      KontrolDokterDetail: {
        allOf: [
          { $ref: '#/components/schemas/KontrolDokter' },
          {
            type: 'object',
            properties: {
              obat: { type: 'array', items: { $ref: '#/components/schemas/Obat' } },
            },
          },
        ],
      },
      ObatInput: {
        type: 'object',
        required: [
          'id_kontrol',
          'nama_obat',
          'dosis',
          'frekuensi',
          'aturan_penggunaan',
          'tanggal_mulai',
        ],
        properties: {
          id_kontrol: { type: 'integer', minimum: 1, example: 1 },
          nama_obat: { type: 'string', maxLength: 100, example: 'Amlodipine' },
          dosis: { type: 'string', maxLength: 100, example: '5 mg' },
          frekuensi: { type: 'string', maxLength: 100, example: '1x sehari' },
          aturan_penggunaan: {
            type: 'string',
            maxLength: 255,
            example: 'Diminum pagi hari sesudah makan',
          },
          tanggal_mulai: { type: 'string', format: 'date', example: '2026-12-16' },
          tanggal_akhir: { type: 'string', format: 'date', nullable: true, example: null },
          status: {
            type: 'string',
            enum: ['aktif', 'selesai', 'dihentikan'],
            default: 'aktif',
            example: 'aktif',
          },
        },
      },
      ObatUpdate: {
        type: 'object',
        properties: {
          id_kontrol: { type: 'integer', minimum: 1 },
          nama_obat: { type: 'string', maxLength: 100 },
          dosis: { type: 'string', maxLength: 100, example: '10 mg' },
          frekuensi: { type: 'string', maxLength: 100 },
          aturan_penggunaan: { type: 'string', maxLength: 255 },
          tanggal_mulai: { type: 'string', format: 'date' },
          tanggal_akhir: { type: 'string', format: 'date', nullable: true },
          status: { type: 'string', enum: ['aktif', 'selesai', 'dihentikan'] },
        },
      },
      Obat: {
        type: 'object',
        properties: {
          id_obat: { type: 'integer', example: 1 },
          id_kontrol: { type: 'integer', example: 1 },
          nama_obat: { type: 'string', example: 'Amlodipine' },
          dosis: { type: 'string', example: '5 mg' },
          frekuensi: { type: 'string', example: '1x sehari' },
          aturan_penggunaan: { type: 'string' },
          tanggal_mulai: { type: 'string', format: 'date' },
          tanggal_akhir: { type: 'string', format: 'date', nullable: true },
          status: { type: 'string', enum: ['aktif', 'selesai', 'dihentikan'] },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      ObatWithVisit: {
        allOf: [
          { $ref: '#/components/schemas/Obat' },
          {
            type: 'object',
            properties: {
              kontrol_dokter: { $ref: '#/components/schemas/KontrolDokterSummary' },
            },
          },
        ],
      },
      GayaHidupInput: {
        type: 'object',
        required: ['judul', 'kategori', 'waktu'],
        properties: {
          judul: { type: 'string', maxLength: 100, example: 'Jalan pagi' },
          kategori: {
            type: 'string',
            enum: ['aktivitas_fisik', 'pola_makan', 'tidur', 'lainnya'],
            example: 'aktivitas_fisik',
          },
          target: { type: 'string', nullable: true, maxLength: 255, example: '30 menit' },
          nilai: { type: 'string', nullable: true, maxLength: 100, example: '35 menit' },
          waktu: { type: 'string', format: 'date-time', example: '2026-12-23T06:30:00+07:00' },
        },
      },
      GayaHidupUpdate: {
        type: 'object',
        properties: {
          judul: { type: 'string', maxLength: 100 },
          kategori: { type: 'string', enum: ['aktivitas_fisik', 'pola_makan', 'tidur', 'lainnya'] },
          target: { type: 'string', nullable: true, maxLength: 255 },
          nilai: { type: 'string', nullable: true, maxLength: 100, example: '40 menit' },
          waktu: { type: 'string', format: 'date-time' },
        },
      },
      GayaHidup: {
        type: 'object',
        properties: {
          id_gaya_hidup: { type: 'integer', example: 1 },
          id_user: { type: 'integer', example: 1 },
          judul: { type: 'string', example: 'Jalan pagi' },
          kategori: { type: 'string', enum: ['aktivitas_fisik', 'pola_makan', 'tidur', 'lainnya'] },
          target: { type: 'string', nullable: true },
          nilai: { type: 'string', nullable: true },
          waktu: { type: 'string', format: 'date-time' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  },
};

module.exports = openApiSpec;