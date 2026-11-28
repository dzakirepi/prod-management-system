/*
 Navicat Premium Data Transfer

 Source Server         : vps_doit_postgre
 Source Server Type    : PostgreSQL
 Source Server Version : 120012
 Source Host           : digital-optima.com:5432
 Source Catalog        : prod_cpi
 Source Schema         : public

 Target Server Type    : PostgreSQL
 Target Server Version : 120012
 File Encoding         : 65001

 Date: 19/02/2024 14:41:21
*/


-- ----------------------------
-- Table structure for process_drawing_print
-- ----------------------------
DROP TABLE IF EXISTS "public"."process_drawing_print";
CREATE TABLE "public"."process_drawing_print" (
  "drawing_id" varchar COLLATE "pg_catalog"."default" NOT NULL
)
;

-- ----------------------------
-- Records of process_drawing_print
-- ----------------------------
INSERT INTO "public"."process_drawing_print" VALUES ('2401003-01');

-- ----------------------------
-- Primary Key structure for table process_drawing_print
-- ----------------------------
ALTER TABLE "public"."process_drawing_print" ADD CONSTRAINT "process_drawing_print_pkey" PRIMARY KEY ("drawing_id");
