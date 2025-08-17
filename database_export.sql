--
-- PostgreSQL database dump
--

-- Dumped from database version 16.9
-- Dumped by pg_dump version 16.9

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: activity_logs; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.activity_logs (
    id integer NOT NULL,
    user_id integer NOT NULL,
    action text NOT NULL,
    resource_type text NOT NULL,
    resource_id integer,
    details text,
    metadata jsonb,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.activity_logs OWNER TO neondb_owner;

--
-- Name: activity_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.activity_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.activity_logs_id_seq OWNER TO neondb_owner;

--
-- Name: activity_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.activity_logs_id_seq OWNED BY public.activity_logs.id;


--
-- Name: approval_workflows; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.approval_workflows (
    id integer NOT NULL,
    document_id integer NOT NULL,
    approver_id integer NOT NULL,
    status text NOT NULL,
    comments text,
    approved_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.approval_workflows OWNER TO neondb_owner;

--
-- Name: approval_workflows_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.approval_workflows_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.approval_workflows_id_seq OWNER TO neondb_owner;

--
-- Name: approval_workflows_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.approval_workflows_id_seq OWNED BY public.approval_workflows.id;


--
-- Name: channels; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.channels (
    id integer NOT NULL,
    name text NOT NULL,
    type text NOT NULL,
    url text,
    description text,
    responsible_user_id integer,
    organization_unit_id integer,
    region text,
    platform text,
    category text,
    is_active boolean DEFAULT true,
    metrics jsonb,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.channels OWNER TO neondb_owner;

--
-- Name: channels_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.channels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.channels_id_seq OWNER TO neondb_owner;

--
-- Name: channels_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.channels_id_seq OWNED BY public.channels.id;


--
-- Name: document_categories; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.document_categories (
    id integer NOT NULL,
    name text NOT NULL,
    description text,
    parent_id integer,
    organization_unit_id integer,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.document_categories OWNER TO neondb_owner;

--
-- Name: document_categories_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.document_categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.document_categories_id_seq OWNER TO neondb_owner;

--
-- Name: document_categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.document_categories_id_seq OWNED BY public.document_categories.id;


--
-- Name: documents; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.documents (
    id integer NOT NULL,
    title text NOT NULL,
    description text,
    type text NOT NULL,
    file_name text NOT NULL,
    file_path text NOT NULL,
    file_size integer,
    tags text[],
    category_id integer,
    author_id integer NOT NULL,
    organization_unit_id integer NOT NULL,
    status text DEFAULT 'draft'::text NOT NULL,
    version integer DEFAULT 1,
    metadata jsonb,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.documents OWNER TO neondb_owner;

--
-- Name: documents_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.documents_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.documents_id_seq OWNER TO neondb_owner;

--
-- Name: documents_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.documents_id_seq OWNED BY public.documents.id;


--
-- Name: keywords; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.keywords (
    id integer NOT NULL,
    keyword text NOT NULL,
    category text,
    priority text NOT NULL,
    alert_threshold integer DEFAULT 24,
    is_active boolean DEFAULT true,
    created_by integer NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.keywords OWNER TO neondb_owner;

--
-- Name: keywords_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.keywords_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.keywords_id_seq OWNER TO neondb_owner;

--
-- Name: keywords_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.keywords_id_seq OWNED BY public.keywords.id;


--
-- Name: media_content; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.media_content (
    id integer NOT NULL,
    title text NOT NULL,
    content text,
    source text NOT NULL,
    source_url text,
    published_at timestamp without time zone,
    topic text,
    sentiment text,
    channel_id integer,
    author_id integer,
    is_processed boolean DEFAULT false,
    tags text[],
    metadata jsonb,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.media_content OWNER TO neondb_owner;

--
-- Name: media_content_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.media_content_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.media_content_id_seq OWNER TO neondb_owner;

--
-- Name: media_content_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.media_content_id_seq OWNED BY public.media_content.id;


--
-- Name: media_downloads; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.media_downloads (
    id integer NOT NULL,
    file_id integer NOT NULL,
    downloaded_by integer NOT NULL,
    download_type text NOT NULL,
    ip_address text,
    user_agent text,
    downloaded_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.media_downloads OWNER TO neondb_owner;

--
-- Name: media_downloads_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.media_downloads_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.media_downloads_id_seq OWNER TO neondb_owner;

--
-- Name: media_downloads_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.media_downloads_id_seq OWNED BY public.media_downloads.id;


--
-- Name: media_files; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.media_files (
    id integer NOT NULL,
    name text NOT NULL,
    original_name text NOT NULL,
    type text NOT NULL,
    mime_type text NOT NULL,
    extension text NOT NULL,
    file_size integer NOT NULL,
    file_path text NOT NULL,
    thumbnail_path text,
    folder_id integer,
    tags text[],
    is_starred boolean DEFAULT false,
    uploaded_by integer NOT NULL,
    organization_unit_id integer NOT NULL,
    metadata jsonb,
    checksum text,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    last_modified_by integer
);


ALTER TABLE public.media_files OWNER TO neondb_owner;

--
-- Name: media_files_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.media_files_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.media_files_id_seq OWNER TO neondb_owner;

--
-- Name: media_files_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.media_files_id_seq OWNED BY public.media_files.id;


--
-- Name: media_folders; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.media_folders (
    id integer NOT NULL,
    name text NOT NULL,
    type text NOT NULL,
    parent_id integer,
    path text NOT NULL,
    description text,
    permissions text DEFAULT 'edit'::text NOT NULL,
    tags text[],
    is_starred boolean DEFAULT false,
    created_by integer NOT NULL,
    organization_unit_id integer NOT NULL,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    last_modified_by integer
);


ALTER TABLE public.media_folders OWNER TO neondb_owner;

--
-- Name: media_folders_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.media_folders_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.media_folders_id_seq OWNER TO neondb_owner;

--
-- Name: media_folders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.media_folders_id_seq OWNED BY public.media_folders.id;


--
-- Name: media_permissions; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.media_permissions (
    id integer NOT NULL,
    resource_type text NOT NULL,
    resource_id integer NOT NULL,
    user_id integer NOT NULL,
    permission text NOT NULL,
    granted_by integer NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.media_permissions OWNER TO neondb_owner;

--
-- Name: media_permissions_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.media_permissions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.media_permissions_id_seq OWNER TO neondb_owner;

--
-- Name: media_permissions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.media_permissions_id_seq OWNED BY public.media_permissions.id;


--
-- Name: media_shares; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.media_shares (
    id integer NOT NULL,
    resource_type text NOT NULL,
    resource_id integer NOT NULL,
    share_token text NOT NULL,
    share_type text NOT NULL,
    allowed_emails text[],
    expires_at timestamp without time zone,
    is_public_to_thaco boolean DEFAULT false,
    created_by integer NOT NULL,
    access_count integer DEFAULT 0,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.media_shares OWNER TO neondb_owner;

--
-- Name: media_shares_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.media_shares_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.media_shares_id_seq OWNER TO neondb_owner;

--
-- Name: media_shares_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.media_shares_id_seq OWNED BY public.media_shares.id;


--
-- Name: media_versions; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.media_versions (
    id integer NOT NULL,
    file_id integer NOT NULL,
    version_number integer NOT NULL,
    file_path text NOT NULL,
    file_size integer NOT NULL,
    changes text,
    created_by integer NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.media_versions OWNER TO neondb_owner;

--
-- Name: media_versions_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.media_versions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.media_versions_id_seq OWNER TO neondb_owner;

--
-- Name: media_versions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.media_versions_id_seq OWNED BY public.media_versions.id;


--
-- Name: organization_units; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.organization_units (
    id integer NOT NULL,
    name text NOT NULL,
    code text NOT NULL,
    level integer NOT NULL,
    parent_id integer,
    manager_id integer,
    description text,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.organization_units OWNER TO neondb_owner;

--
-- Name: organization_units_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.organization_units_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.organization_units_id_seq OWNER TO neondb_owner;

--
-- Name: organization_units_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.organization_units_id_seq OWNED BY public.organization_units.id;


--
-- Name: shares; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.shares (
    id integer NOT NULL,
    resource_type text NOT NULL,
    resource_id integer NOT NULL,
    shared_by_user_id integer NOT NULL,
    shared_with_user_id integer,
    shared_with_email text,
    permission text DEFAULT 'viewer'::text NOT NULL,
    share_token text,
    is_public boolean DEFAULT false,
    expires_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.shares OWNER TO neondb_owner;

--
-- Name: shares_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.shares_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.shares_id_seq OWNER TO neondb_owner;

--
-- Name: shares_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.shares_id_seq OWNED BY public.shares.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username text NOT NULL,
    password text NOT NULL,
    email text NOT NULL,
    full_name text NOT NULL,
    role text NOT NULL,
    organization_unit_id integer,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.users OWNER TO neondb_owner;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO neondb_owner;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: activity_logs id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.activity_logs ALTER COLUMN id SET DEFAULT nextval('public.activity_logs_id_seq'::regclass);


--
-- Name: approval_workflows id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.approval_workflows ALTER COLUMN id SET DEFAULT nextval('public.approval_workflows_id_seq'::regclass);


--
-- Name: channels id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.channels ALTER COLUMN id SET DEFAULT nextval('public.channels_id_seq'::regclass);


--
-- Name: document_categories id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.document_categories ALTER COLUMN id SET DEFAULT nextval('public.document_categories_id_seq'::regclass);


--
-- Name: documents id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.documents ALTER COLUMN id SET DEFAULT nextval('public.documents_id_seq'::regclass);


--
-- Name: keywords id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.keywords ALTER COLUMN id SET DEFAULT nextval('public.keywords_id_seq'::regclass);


--
-- Name: media_content id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.media_content ALTER COLUMN id SET DEFAULT nextval('public.media_content_id_seq'::regclass);


--
-- Name: media_downloads id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.media_downloads ALTER COLUMN id SET DEFAULT nextval('public.media_downloads_id_seq'::regclass);


--
-- Name: media_files id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.media_files ALTER COLUMN id SET DEFAULT nextval('public.media_files_id_seq'::regclass);


--
-- Name: media_folders id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.media_folders ALTER COLUMN id SET DEFAULT nextval('public.media_folders_id_seq'::regclass);


--
-- Name: media_permissions id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.media_permissions ALTER COLUMN id SET DEFAULT nextval('public.media_permissions_id_seq'::regclass);


--
-- Name: media_shares id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.media_shares ALTER COLUMN id SET DEFAULT nextval('public.media_shares_id_seq'::regclass);


--
-- Name: media_versions id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.media_versions ALTER COLUMN id SET DEFAULT nextval('public.media_versions_id_seq'::regclass);


--
-- Name: organization_units id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.organization_units ALTER COLUMN id SET DEFAULT nextval('public.organization_units_id_seq'::regclass);


--
-- Name: shares id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.shares ALTER COLUMN id SET DEFAULT nextval('public.shares_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: activity_logs; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.activity_logs (id, user_id, action, resource_type, resource_id, details, metadata, created_at) FROM stdin;
1	1	system_init	system	\N	Khởi tạo hệ thống và tạo dữ liệu mẫu	{"version": "1.0.0"}	2025-06-02 13:40:30.129922
2	1	login	auth	1	User logged in	\N	2025-06-02 13:42:08.700421
3	1	login	auth	1	User logged in	\N	2025-06-02 13:45:31.749445
4	1	login	auth	1	User logged in	\N	2025-06-02 13:48:24.798811
5	1	create	organization_unit	7	Created organization unit: 	\N	2025-06-02 13:51:55.30544
6	1	login	auth	1	User logged in	\N	2025-06-02 13:53:28.986461
7	1	login	auth	1	User logged in	\N	2025-06-02 14:07:13.65144
8	1	login	auth	1	User logged in	\N	2025-06-02 14:10:05.639051
9	1	login	auth	1	User logged in	\N	2025-06-02 14:16:37.625868
10	1	login	auth	1	User logged in	\N	2025-06-02 14:18:30.145736
11	1	login	auth	1	User logged in	\N	2025-06-02 14:20:43.494052
12	1	login	auth	1	User logged in	\N	2025-06-02 14:24:19.500781
13	1	login	auth	1	User logged in	\N	2025-06-02 14:27:22.909756
14	1	login	auth	1	User logged in	\N	2025-06-02 14:30:27.724533
15	1	login	auth	1	User logged in	\N	2025-06-02 14:34:36.230578
16	1	login	auth	1	User logged in	\N	2025-06-02 14:35:18.874655
17	1	login	auth	1	User logged in	\N	2025-06-02 14:35:32.565991
18	1	login	auth	1	User logged in	\N	2025-06-02 14:42:52.931944
19	1	login	auth	1	User logged in	\N	2025-06-02 14:46:49.677416
20	1	upload	media_file	1	Uploaded file: logo-6-3.png (0.03MB)	{"fileName": "logo-6-3.png", "fileSize": 26846, "folderId": "1", "mimeType": "image/png"}	2025-06-02 14:47:01.243502
21	1	login	auth	1	User logged in	\N	2025-06-02 14:49:47.154527
22	1	login	auth	1	User logged in	\N	2025-06-02 14:53:25.863418
23	1	upload	media_file	2	Uploaded file: AQMV3Nemt1lFY3bo3AnxFOLhj2oeHayxPVeQaZvw0mKXNrw21rRJgdY54M05YH0gZLBBsXZLHhMCRXnAy_Qzt_2739655439386196.mp4 (25.83MB)	{"fileName": "AQMV3Nemt1lFY3bo3AnxFOLhj2oeHayxPVeQaZvw0mKXNrw21rRJgdY54M05YH0gZLBBsXZLHhMCRXnAy_Qzt_2739655439386196.mp4", "fileSize": 27084807, "mimeType": "video/mp4"}	2025-06-02 14:54:05.615236
24	1	upload	media_file	3	Uploaded file: AQMV3Nemt1lFY3bo3AnxFOLhj2oeHayxPVeQaZvw0mKXNrw21rRJgdY54M05YH0gZLBBsXZLHhMCRXnAy_Qzt_2739655439386196.mp4 (25.83MB)	{"fileName": "AQMV3Nemt1lFY3bo3AnxFOLhj2oeHayxPVeQaZvw0mKXNrw21rRJgdY54M05YH0gZLBBsXZLHhMCRXnAy_Qzt_2739655439386196.mp4", "fileSize": 27084807, "mimeType": "video/mp4"}	2025-06-02 14:54:22.877579
25	1	login	auth	1	User logged in	\N	2025-06-02 14:58:22.622172
26	1	login	auth	1	User logged in	\N	2025-06-03 03:21:57.219428
27	1	login	auth	1	User logged in	\N	2025-06-03 03:57:51.504728
28	1	login	auth	1	User logged in	\N	2025-06-03 03:58:33.825019
29	1	login	auth	1	User logged in	\N	2025-06-03 04:16:51.116928
30	1	login	auth	1	User logged in	\N	2025-06-03 04:19:22.005996
31	1	login	auth	1	User logged in	\N	2025-06-03 04:50:38.939831
32	1	login	auth	1	User logged in	\N	2025-06-03 04:54:08.890998
33	1	login	auth	1	User logged in	\N	2025-06-03 06:34:57.770272
34	1	login	auth	1	User logged in	\N	2025-06-03 06:39:33.4483
35	1	login	auth	1	User logged in	\N	2025-06-03 06:44:11.90653
36	1	login	auth	1	User logged in	\N	2025-06-03 06:48:21.309089
37	1	login	auth	1	User logged in	\N	2025-06-03 06:56:57.073596
38	1	login	auth	1	User logged in	\N	2025-06-03 07:03:56.459933
39	1	login	auth	1	User logged in	\N	2025-06-03 07:12:26.284556
40	1	login	auth	1	User logged in	\N	2025-06-03 07:28:38.265038
41	1	login	auth	1	User logged in	\N	2025-06-03 07:31:14.312961
42	1	login	auth	1	User logged in	\N	2025-06-03 07:31:21.233779
43	1	login	auth	1	User logged in	\N	2025-06-03 07:31:24.188234
44	1	login	auth	1	User logged in	\N	2025-06-03 08:17:16.822412
45	1	login	auth	1	User logged in	\N	2025-06-03 08:20:34.358637
46	1	login	auth	1	User logged in	\N	2025-06-03 08:24:22.191501
47	1	login	auth	1	User logged in	\N	2025-06-03 08:26:22.229928
48	1	upload	media_file	4	Uploaded file: banner-1920x860-px-5-4.jpg (0.44MB)	{"fileName": "banner-1920x860-px-5-4.jpg", "fileSize": 457972, "folderId": "5", "mimeType": "image/jpeg"}	2025-06-03 08:26:37.229182
49	1	upload	media_file	5	Uploaded file: Bang_Tinh_Nang_THACO_Module_1_2_3.xlsx (0.01MB)	{"fileName": "Bang_Tinh_Nang_THACO_Module_1_2_3.xlsx", "fileSize": 6353, "folderId": "6", "mimeType": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}	2025-06-03 08:27:09.44341
50	1	login	auth	1	User logged in	\N	2025-06-03 08:29:11.689462
51	1	upload	media_file	6	Uploaded file: Japanese_Girl_s_Anh_Duy_Admiration.mp4 (1.75MB)	{"fileName": "Japanese_Girl_s_Anh_Duy_Admiration.mp4", "fileSize": 1835587, "mimeType": "video/mp4"}	2025-06-03 08:29:34.888489
52	1	upload	media_file	7	Uploaded file: Iron_Pigs_vs_Menacing_Wolf.mp4 (4.19MB)	{"fileName": "Iron_Pigs_vs_Menacing_Wolf.mp4", "fileSize": 4392658, "mimeType": "video/mp4"}	2025-06-03 08:30:06.424812
53	1	login	auth	1	User logged in	\N	2025-06-03 08:33:45.601899
54	1	login	auth	1	User logged in	\N	2025-06-03 08:36:31.190581
55	1	login	auth	1	User logged in	\N	2025-06-03 08:40:14.391639
56	1	login	auth	1	User logged in	\N	2025-06-03 08:41:18.527223
57	1	login	auth	1	User logged in	\N	2025-06-03 08:43:03.367777
58	1	login	auth	1	User logged in	\N	2025-06-03 08:46:19.480893
59	1	login	auth	1	User logged in	\N	2025-06-03 08:58:15.143943
60	1	login	auth	1	User logged in	\N	2025-06-03 08:58:25.511376
61	1	login	auth	1	User logged in	\N	2025-06-04 04:27:27.737691
62	1	login	auth	1	User logged in	\N	2025-06-04 04:35:03.569033
63	1	login	auth	1	User logged in	\N	2025-06-04 04:41:39.379153
64	1	login	auth	1	User logged in	\N	2025-06-04 04:42:21.647308
65	1	login	auth	1	User logged in	\N	2025-06-04 04:43:41.738918
66	1	login	auth	1	User logged in	\N	2025-06-04 04:51:08.552916
67	1	login	auth	1	User logged in	\N	2025-06-04 04:52:15.38595
68	1	login	auth	1	User logged in	\N	2025-06-04 05:43:04.459446
69	1	login	auth	1	User logged in	\N	2025-06-04 05:44:51.901065
70	1	upload	media_file	8	Uploaded file: banner-1920x860-px-5-4.jpg (0.44MB)	{"fileName": "banner-1920x860-px-5-4.jpg", "fileSize": 457972, "mimeType": "image/jpeg"}	2025-06-04 05:45:03.777379
71	1	login	auth	1	User logged in	\N	2025-06-04 05:50:26.944308
72	1	login	auth	1	User logged in	\N	2025-06-04 05:52:19.176849
73	1	login	auth	1	User logged in	\N	2025-06-04 05:54:06.230007
74	1	upload	media_file	9	Uploaded file: BM02_TTBM_BBSW.docx (0.04MB)	{"fileName": "BM02_TTBM_BBSW.docx", "fileSize": 47108, "mimeType": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"}	2025-06-04 05:54:29.669863
75	1	login	auth	1	User logged in	\N	2025-06-04 06:08:17.259726
76	1	login	auth	1	User logged in	\N	2025-06-04 06:18:58.521282
77	1	login	auth	1	User logged in	\N	2025-06-04 06:23:06.087842
78	1	login	auth	1	User logged in	\N	2025-06-04 06:26:16.997052
79	1	login	auth	1	User logged in	\N	2025-06-04 06:29:12.80119
80	1	login	auth	1	User logged in	\N	2025-06-04 06:32:22.903133
81	1	download	media_folder	5	Downloaded folder as ZIP: Test Folder (1 files)	{"fileCount": 1, "downloadIP": "172.31.128.60", "folderName": "Test Folder"}	2025-06-04 06:32:28.159428
82	1	download	media_file	9	Downloaded file: BM02_TTBM_BBSW.docx (0.04MB)	{"fileName": "BM02_TTBM_BBSW.docx", "fileSize": 47108, "mimeType": "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "downloadIP": "172.31.128.60"}	2025-06-04 06:32:42.047645
83	1	login	auth	1	User logged in	\N	2025-06-04 06:43:43.768073
84	1	login	auth	1	User logged in	\N	2025-06-04 06:49:06.841236
85	1	login	auth	1	User logged in	\N	2025-06-04 06:52:27.915278
86	1	login	auth	1	User logged in	\N	2025-06-04 06:53:48.040679
87	1	login	auth	1	User logged in	\N	2025-06-04 06:56:13.862226
88	1	login	auth	1	User logged in	\N	2025-06-04 06:59:19.520699
89	1	login	auth	1	User logged in	\N	2025-06-04 07:04:54.919846
90	1	login	auth	1	User logged in	\N	2025-06-04 07:07:03.207613
91	1	login	auth	1	User logged in	\N	2025-06-04 07:08:38.513283
92	1	login	auth	1	User logged in	\N	2025-06-04 07:09:00.869437
93	1	login	auth	1	User logged in	\N	2025-06-04 07:10:30.255228
94	1	login	auth	1	User logged in	\N	2025-06-04 07:11:27.016765
95	1	login	auth	1	User logged in	\N	2025-06-04 07:16:40.471728
96	1	login	auth	1	User logged in	\N	2025-06-04 07:20:55.788108
97	1	login	auth	1	User logged in	\N	2025-06-04 07:27:08.69718
98	1	login	auth	1	User logged in	\N	2025-06-04 07:28:41.587128
99	1	login	auth	1	User logged in	\N	2025-06-04 07:29:50.929182
100	1	login	auth	1	User logged in	\N	2025-06-04 07:31:41.393278
101	1	login	auth	1	User logged in	\N	2025-06-04 07:56:53.655657
102	1	login	auth	1	User logged in	\N	2025-06-04 07:59:29.013061
103	1	login	auth	1	User logged in	\N	2025-06-04 08:00:16.229559
104	1	login	auth	1	User logged in	\N	2025-06-04 08:01:27.393878
105	1	login	auth	1	User logged in	\N	2025-06-04 08:02:48.509096
106	1	login	auth	1	User logged in	\N	2025-06-04 08:03:08.724332
107	1	login	auth	1	User logged in	\N	2025-06-04 08:05:06.320853
108	1	login	auth	1	User logged in	\N	2025-06-04 08:06:10.228482
109	1	login	auth	1	User logged in	\N	2025-06-04 08:07:51.874695
110	1	login	auth	1	User logged in	\N	2025-06-04 08:08:04.406214
111	1	login	auth	1	User logged in	\N	2025-06-04 08:08:14.327912
112	1	login	auth	1	User logged in	\N	2025-06-04 08:16:04.837762
113	1	download	media_folder	6	Downloaded folder as ZIP: Tài liệu B (1 files)	{"fileCount": 1, "downloadIP": "172.31.128.60", "folderName": "Tài liệu B"}	2025-06-04 08:16:15.127888
114	1	login	auth	1	User logged in	\N	2025-06-04 08:18:00.581608
115	1	login	auth	1	User logged in	\N	2025-06-04 08:20:29.560028
116	1	login	auth	1	User logged in	\N	2025-06-04 08:43:49.382755
117	1	login	auth	1	User logged in	\N	2025-06-04 10:59:29.131891
118	1	login	auth	1	User logged in	\N	2025-06-04 14:22:08.215413
119	1	login	auth	1	User logged in	\N	2025-06-04 14:22:12.290733
120	1	login	auth	1	User logged in	\N	2025-06-04 14:22:13.898718
121	1	login	auth	1	User logged in	\N	2025-06-04 14:22:15.26196
122	1	login	auth	1	User logged in	\N	2025-06-05 11:39:59.696042
123	1	login	auth	1	User logged in	\N	2025-06-05 12:50:03.471053
124	1	login	auth	1	User logged in	\N	2025-06-11 04:50:28.464268
125	1	login	auth	1	User logged in	\N	2025-08-17 06:30:04.867258
\.


--
-- Data for Name: approval_workflows; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.approval_workflows (id, document_id, approver_id, status, comments, approved_at, created_at) FROM stdin;
\.


--
-- Data for Name: channels; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.channels (id, name, type, url, description, responsible_user_id, organization_unit_id, region, platform, category, is_active, metrics, created_at) FROM stdin;
1	THACO Official Facebook	facebook	https://facebook.com/thaco.official	Trang Facebook chính thức của THACO	1	1	national	facebook	social_media	t	{}	2025-06-02 13:40:29.917498
2	Báo Đầu tư	news_website	https://baodautu.vn	Báo Đầu tư - nguồn tin kinh tế	1	1	national	web	news	t	{}	2025-06-02 13:40:29.963088
\.


--
-- Data for Name: document_categories; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.document_categories (id, name, description, parent_id, organization_unit_id, created_at) FROM stdin;
1	Chính sách & Quy định	Các văn bản chính sách và quy định của tập đoàn	\N	1	2025-06-02 13:40:29.723057
2	Quy trình & Hướng dẫn	Quy trình làm việc và hướng dẫn thực hiện	\N	1	2025-06-02 13:40:29.793937
\.


--
-- Data for Name: documents; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.documents (id, title, description, type, file_name, file_path, file_size, tags, category_id, author_id, organization_unit_id, status, version, metadata, created_at, updated_at) FROM stdin;
1	Quy định về Quản lý Thông tin Nội bộ	Quy định chung về quản lý và bảo mật thông tin nội bộ tập đoàn	policy	QD-QLTT-2024.pdf	/documents/QD-QLTT-2024.pdf	2048000	\N	1	1	1	approved	1	{}	2025-06-02 13:40:29.834739	2025-06-02 13:40:29.834739
2	Hướng dẫn Sử dụng Hệ thống IMS	Hướng dẫn chi tiết cách sử dụng hệ thống quản lý thông tin IMS	manual	HD-IMS-2024.pdf	/documents/HD-IMS-2024.pdf	5120000	\N	2	1	1	draft	1	{}	2025-06-02 13:40:29.878064	2025-06-02 13:40:29.878064
\.


--
-- Data for Name: keywords; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.keywords (id, keyword, category, priority, alert_threshold, is_active, created_by, created_at) FROM stdin;
1	THACO	brand	high	10	t	1	2025-06-02 13:40:30.000913
2	Trường Hải	brand	high	5	t	1	2025-06-02 13:40:30.051311
3	ô tô THACO	product	medium	15	t	1	2025-06-02 13:40:30.091458
\.


--
-- Data for Name: media_content; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.media_content (id, title, content, source, source_url, published_at, topic, sentiment, channel_id, author_id, is_processed, tags, metadata, created_at) FROM stdin;
\.


--
-- Data for Name: media_downloads; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.media_downloads (id, file_id, downloaded_by, download_type, ip_address, user_agent, downloaded_at) FROM stdin;
1	9	1	direct	172.31.128.60	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36	2025-06-04 06:32:42.005108
\.


--
-- Data for Name: media_files; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.media_files (id, name, original_name, type, mime_type, extension, file_size, file_path, thumbnail_path, folder_id, tags, is_starred, uploaded_by, organization_unit_id, metadata, checksum, is_active, created_at, updated_at, last_modified_by) FROM stdin;
1	d6ef626b-e009-478e-8bda-0963e918dd0d.png	logo-6-3.png	image	image/png	.png	26846	uploads/d6ef626b-e009-478e-8bda-0963e918dd0d.png	\N	1	{}	f	1	1	{"encoding": "7bit", "originalSize": 26846}	b2fcec3d2339248b089bc6ab87ee098f	t	2025-06-02 14:47:01.194113	2025-06-02 14:47:01.194113	1
4	a129a441-84ba-441f-a2ff-1ae405fb2869.jpg	banner-1920x860-px-5-4.jpg	image	image/jpeg	.jpg	457972	uploads/a129a441-84ba-441f-a2ff-1ae405fb2869.jpg	\N	5	{}	f	1	1	{"encoding": "7bit", "originalSize": 457972}	824359f4dbfac3a79695342d9bf1da54	t	2025-06-03 08:26:37.177153	2025-06-03 08:26:37.177153	1
5	5b8444d2-8409-4050-8403-46fe3cfe7a3b.xlsx	Bang_Tinh_Nang_THACO_Module_1_2_3.xlsx	document	application/vnd.openxmlformats-officedocument.spreadsheetml.sheet	.xlsx	6353	uploads/5b8444d2-8409-4050-8403-46fe3cfe7a3b.xlsx	\N	6	{}	f	1	1	{"encoding": "7bit", "originalSize": 6353}	4e217fe9a075da470d0dd22a80bba98d	t	2025-06-03 08:27:09.398506	2025-06-03 08:27:09.398506	1
7	8cf64d6f-dcd9-4056-80dd-cecb52570daf.mp4	Iron_Pigs_vs_Menacing_Wolf.mp4	video	video/mp4	.mp4	4392658	uploads/8cf64d6f-dcd9-4056-80dd-cecb52570daf.mp4	\N	\N	{}	f	1	1	{"encoding": "7bit", "originalSize": 4392658}	8ff6f721fd1f6049fea132af3531f645	t	2025-06-03 08:30:06.376712	2025-06-03 08:30:06.376712	1
8	39d1f3fc-3501-4427-a865-11a3574f47ab.jpg	banner-1920x860-px-5-4.jpg	image	image/jpeg	.jpg	457972	uploads/39d1f3fc-3501-4427-a865-11a3574f47ab.jpg	\N	\N	{}	f	1	1	{"encoding": "7bit", "originalSize": 457972}	824359f4dbfac3a79695342d9bf1da54	t	2025-06-04 05:45:03.736889	2025-06-04 05:45:03.736889	1
9	5dbe6dd9-13dd-45a8-89f0-731b14ff6b37.docx	BM02_TTBM_BBSW.docx	document	application/vnd.openxmlformats-officedocument.wordprocessingml.document	.docx	47108	uploads/5dbe6dd9-13dd-45a8-89f0-731b14ff6b37.docx	\N	\N	{}	f	1	1	{"encoding": "7bit", "originalSize": 47108}	9b7ed3af6ef2655fcbf3d7446a8e8845	t	2025-06-04 05:54:29.623302	2025-06-04 05:54:29.623302	1
\.


--
-- Data for Name: media_folders; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.media_folders (id, name, type, parent_id, path, description, permissions, tags, is_starred, created_by, organization_unit_id, is_active, created_at, updated_at, last_modified_by) FROM stdin;
2	tài liệu test	album	1	/tài liệu test	tài liệu test	edit	{violet}	f	1	1	t	2025-06-02 14:44:23.61195	2025-06-02 14:44:23.61195	\N
3	Media	album	1	/Media	Media	edit	{cyan}	f	1	1	t	2025-06-02 14:47:18.697799	2025-06-02 14:47:18.697799	\N
4	Tài liệu A	folder	1	/Tài liệu A	Tài liệu A	edit	{project}	f	1	1	t	2025-06-03 08:21:15.73008	2025-06-03 08:21:15.73008	\N
5	Test Folder	folder	\N	Test Folder	Test	edit	{}	f	1	1	t	2025-06-03 08:23:24.315869	2025-06-03 08:23:24.315869	\N
6	Tài liệu B	folder	\N	Tài liệu B	Tài liệu B	edit	{private}	f	1	1	t	2025-06-03 08:26:57.983285	2025-06-03 08:26:57.983285	\N
7	adasddas	folder	\N	adasddas	sadasdasd	edit	{archive}	f	1	1	t	2025-06-04 06:23:28.983713	2025-06-04 06:23:28.983713	\N
\.


--
-- Data for Name: media_permissions; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.media_permissions (id, resource_type, resource_id, user_id, permission, granted_by, created_at) FROM stdin;
\.


--
-- Data for Name: media_shares; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.media_shares (id, resource_type, resource_id, share_token, share_type, allowed_emails, expires_at, is_public_to_thaco, created_by, access_count, is_active, created_at) FROM stdin;
\.


--
-- Data for Name: media_versions; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.media_versions (id, file_id, version_number, file_path, file_size, changes, created_by, created_at) FROM stdin;
\.


--
-- Data for Name: organization_units; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.organization_units (id, name, code, level, parent_id, manager_id, description, is_active, created_at) FROM stdin;
1	VP Điều hành	VPDH	1	\N	\N	Văn phòng điều hành Tập đoàn THACO	t	2025-06-02 13:40:29.359852
2	Miền Bắc	MB	2	1	\N	Khu vực miền Bắc	t	2025-06-02 13:40:29.472769
3	Miền Nam	MN	2	1	\N	Khu vực miền Nam	t	2025-06-02 13:40:29.514883
4	Khối Sản xuất	KSX	2	1	\N	Khối sản xuất chính	t	2025-06-02 13:40:29.555521
5	THACO AUTO Hải Phòng	TAHP	3	2	\N	Nhà máy THACO AUTO tại Hải Phòng	t	2025-06-02 13:40:29.594068
6	THACO AUTO Bình Dương	TABD	3	3	\N	Nhà máy THACO AUTO tại Bình Dương	t	2025-06-02 13:40:29.631265
7			1	\N	\N		t	2025-06-02 13:51:55.235381
\.


--
-- Data for Name: shares; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.shares (id, resource_type, resource_id, shared_by_user_id, shared_with_user_id, shared_with_email, permission, share_token, is_public, expires_at, created_at) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.users (id, username, password, email, full_name, role, organization_unit_id, is_active, created_at) FROM stdin;
1	admin	password	admin@thaco.com.vn	Quản trị viên hệ thống	admin	1	t	2025-06-02 13:40:29.669182
\.


--
-- Name: activity_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.activity_logs_id_seq', 125, true);


--
-- Name: approval_workflows_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.approval_workflows_id_seq', 1, false);


--
-- Name: channels_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.channels_id_seq', 2, true);


--
-- Name: document_categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.document_categories_id_seq', 2, true);


--
-- Name: documents_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.documents_id_seq', 2, true);


--
-- Name: keywords_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.keywords_id_seq', 3, true);


--
-- Name: media_content_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.media_content_id_seq', 1, false);


--
-- Name: media_downloads_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.media_downloads_id_seq', 1, true);


--
-- Name: media_files_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.media_files_id_seq', 9, true);


--
-- Name: media_folders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.media_folders_id_seq', 7, true);


--
-- Name: media_permissions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.media_permissions_id_seq', 1, false);


--
-- Name: media_shares_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.media_shares_id_seq', 1, false);


--
-- Name: media_versions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.media_versions_id_seq', 1, false);


--
-- Name: organization_units_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.organization_units_id_seq', 7, true);


--
-- Name: shares_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.shares_id_seq', 1, false);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.users_id_seq', 1, true);


--
-- Name: activity_logs activity_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.activity_logs
    ADD CONSTRAINT activity_logs_pkey PRIMARY KEY (id);


--
-- Name: approval_workflows approval_workflows_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.approval_workflows
    ADD CONSTRAINT approval_workflows_pkey PRIMARY KEY (id);


--
-- Name: channels channels_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.channels
    ADD CONSTRAINT channels_pkey PRIMARY KEY (id);


--
-- Name: document_categories document_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.document_categories
    ADD CONSTRAINT document_categories_pkey PRIMARY KEY (id);


--
-- Name: documents documents_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.documents
    ADD CONSTRAINT documents_pkey PRIMARY KEY (id);


--
-- Name: keywords keywords_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.keywords
    ADD CONSTRAINT keywords_pkey PRIMARY KEY (id);


--
-- Name: media_content media_content_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.media_content
    ADD CONSTRAINT media_content_pkey PRIMARY KEY (id);


--
-- Name: media_downloads media_downloads_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.media_downloads
    ADD CONSTRAINT media_downloads_pkey PRIMARY KEY (id);


--
-- Name: media_files media_files_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.media_files
    ADD CONSTRAINT media_files_pkey PRIMARY KEY (id);


--
-- Name: media_folders media_folders_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.media_folders
    ADD CONSTRAINT media_folders_pkey PRIMARY KEY (id);


--
-- Name: media_permissions media_permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.media_permissions
    ADD CONSTRAINT media_permissions_pkey PRIMARY KEY (id);


--
-- Name: media_shares media_shares_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.media_shares
    ADD CONSTRAINT media_shares_pkey PRIMARY KEY (id);


--
-- Name: media_shares media_shares_share_token_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.media_shares
    ADD CONSTRAINT media_shares_share_token_unique UNIQUE (share_token);


--
-- Name: media_versions media_versions_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.media_versions
    ADD CONSTRAINT media_versions_pkey PRIMARY KEY (id);


--
-- Name: organization_units organization_units_code_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.organization_units
    ADD CONSTRAINT organization_units_code_unique UNIQUE (code);


--
-- Name: organization_units organization_units_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.organization_units
    ADD CONSTRAINT organization_units_pkey PRIMARY KEY (id);


--
-- Name: shares shares_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.shares
    ADD CONSTRAINT shares_pkey PRIMARY KEY (id);


--
-- Name: shares shares_share_token_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.shares
    ADD CONSTRAINT shares_share_token_unique UNIQUE (share_token);


--
-- Name: users users_email_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_unique UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_unique UNIQUE (username);


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO neon_superuser WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON TABLES TO neon_superuser WITH GRANT OPTION;


--
-- PostgreSQL database dump complete
--

