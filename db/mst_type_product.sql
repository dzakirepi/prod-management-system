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

 Date: 20/02/2024 23:05:13
*/


-- ----------------------------
-- Table structure for mst_type_product
-- ----------------------------
DROP TABLE IF EXISTS "public"."mst_type_product";
CREATE TABLE "public"."mst_type_product" (
  "product_type" varchar(32) COLLATE "pg_catalog"."default" NOT NULL,
  "product_type_name" varchar(255) COLLATE "pg_catalog"."default"
)
;
