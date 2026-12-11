var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/diff-match-patch/index.js
var require_diff_match_patch = __commonJS({
  "node_modules/diff-match-patch/index.js"(exports, module) {
    var diff_match_patch4 = function() {
      this.Diff_Timeout = 1;
      this.Diff_EditCost = 4;
      this.Match_Threshold = 0.5;
      this.Match_Distance = 1e3;
      this.Patch_DeleteThreshold = 0.5;
      this.Patch_Margin = 4;
      this.Match_MaxBits = 32;
    };
    var DIFF_DELETE = -1;
    var DIFF_INSERT = 1;
    var DIFF_EQUAL = 0;
    diff_match_patch4.Diff = function(op, text) {
      return [op, text];
    };
    diff_match_patch4.prototype.diff_main = function(text1, text2, opt_checklines, opt_deadline) {
      if (typeof opt_deadline == "undefined") {
        if (this.Diff_Timeout <= 0) {
          opt_deadline = Number.MAX_VALUE;
        } else {
          opt_deadline = (/* @__PURE__ */ new Date()).getTime() + this.Diff_Timeout * 1e3;
        }
      }
      var deadline = opt_deadline;
      if (text1 == null || text2 == null) {
        throw new Error("Null input. (diff_main)");
      }
      if (text1 == text2) {
        if (text1) {
          return [new diff_match_patch4.Diff(DIFF_EQUAL, text1)];
        }
        return [];
      }
      if (typeof opt_checklines == "undefined") {
        opt_checklines = true;
      }
      var checklines = opt_checklines;
      var commonlength = this.diff_commonPrefix(text1, text2);
      var commonprefix = text1.substring(0, commonlength);
      text1 = text1.substring(commonlength);
      text2 = text2.substring(commonlength);
      commonlength = this.diff_commonSuffix(text1, text2);
      var commonsuffix = text1.substring(text1.length - commonlength);
      text1 = text1.substring(0, text1.length - commonlength);
      text2 = text2.substring(0, text2.length - commonlength);
      var diffs = this.diff_compute_(text1, text2, checklines, deadline);
      if (commonprefix) {
        diffs.unshift(new diff_match_patch4.Diff(DIFF_EQUAL, commonprefix));
      }
      if (commonsuffix) {
        diffs.push(new diff_match_patch4.Diff(DIFF_EQUAL, commonsuffix));
      }
      this.diff_cleanupMerge(diffs);
      return diffs;
    };
    diff_match_patch4.prototype.diff_compute_ = function(text1, text2, checklines, deadline) {
      var diffs;
      if (!text1) {
        return [new diff_match_patch4.Diff(DIFF_INSERT, text2)];
      }
      if (!text2) {
        return [new diff_match_patch4.Diff(DIFF_DELETE, text1)];
      }
      var longtext = text1.length > text2.length ? text1 : text2;
      var shorttext = text1.length > text2.length ? text2 : text1;
      var i2 = longtext.indexOf(shorttext);
      if (i2 != -1) {
        diffs = [
          new diff_match_patch4.Diff(DIFF_INSERT, longtext.substring(0, i2)),
          new diff_match_patch4.Diff(DIFF_EQUAL, shorttext),
          new diff_match_patch4.Diff(
            DIFF_INSERT,
            longtext.substring(i2 + shorttext.length)
          )
        ];
        if (text1.length > text2.length) {
          diffs[0][0] = diffs[2][0] = DIFF_DELETE;
        }
        return diffs;
      }
      if (shorttext.length == 1) {
        return [
          new diff_match_patch4.Diff(DIFF_DELETE, text1),
          new diff_match_patch4.Diff(DIFF_INSERT, text2)
        ];
      }
      var hm = this.diff_halfMatch_(text1, text2);
      if (hm) {
        var text1_a = hm[0];
        var text1_b = hm[1];
        var text2_a = hm[2];
        var text2_b = hm[3];
        var mid_common = hm[4];
        var diffs_a = this.diff_main(text1_a, text2_a, checklines, deadline);
        var diffs_b = this.diff_main(text1_b, text2_b, checklines, deadline);
        return diffs_a.concat(
          [new diff_match_patch4.Diff(DIFF_EQUAL, mid_common)],
          diffs_b
        );
      }
      if (checklines && text1.length > 100 && text2.length > 100) {
        return this.diff_lineMode_(text1, text2, deadline);
      }
      return this.diff_bisect_(text1, text2, deadline);
    };
    diff_match_patch4.prototype.diff_lineMode_ = function(text1, text2, deadline) {
      var a = this.diff_linesToChars_(text1, text2);
      text1 = a.chars1;
      text2 = a.chars2;
      var linearray = a.lineArray;
      var diffs = this.diff_main(text1, text2, false, deadline);
      this.diff_charsToLines_(diffs, linearray);
      this.diff_cleanupSemantic(diffs);
      diffs.push(new diff_match_patch4.Diff(DIFF_EQUAL, ""));
      var pointer = 0;
      var count_delete = 0;
      var count_insert = 0;
      var text_delete = "";
      var text_insert = "";
      while (pointer < diffs.length) {
        switch (diffs[pointer][0]) {
          case DIFF_INSERT:
            count_insert++;
            text_insert += diffs[pointer][1];
            break;
          case DIFF_DELETE:
            count_delete++;
            text_delete += diffs[pointer][1];
            break;
          case DIFF_EQUAL:
            if (count_delete >= 1 && count_insert >= 1) {
              diffs.splice(
                pointer - count_delete - count_insert,
                count_delete + count_insert
              );
              pointer = pointer - count_delete - count_insert;
              var subDiff = this.diff_main(text_delete, text_insert, false, deadline);
              for (var j = subDiff.length - 1; j >= 0; j--) {
                diffs.splice(pointer, 0, subDiff[j]);
              }
              pointer = pointer + subDiff.length;
            }
            count_insert = 0;
            count_delete = 0;
            text_delete = "";
            text_insert = "";
            break;
        }
        pointer++;
      }
      diffs.pop();
      return diffs;
    };
    diff_match_patch4.prototype.diff_bisect_ = function(text1, text2, deadline) {
      var text1_length = text1.length;
      var text2_length = text2.length;
      var max_d = Math.ceil((text1_length + text2_length) / 2);
      var v_offset = max_d;
      var v_length = 2 * max_d;
      var v1 = new Array(v_length);
      var v2 = new Array(v_length);
      for (var x2 = 0; x2 < v_length; x2++) {
        v1[x2] = -1;
        v2[x2] = -1;
      }
      v1[v_offset + 1] = 0;
      v2[v_offset + 1] = 0;
      var delta = text1_length - text2_length;
      var front = delta % 2 != 0;
      var k1start = 0;
      var k1end = 0;
      var k2start = 0;
      var k2end = 0;
      for (var d = 0; d < max_d; d++) {
        if ((/* @__PURE__ */ new Date()).getTime() > deadline) {
          break;
        }
        for (var k1 = -d + k1start; k1 <= d - k1end; k1 += 2) {
          var k1_offset = v_offset + k1;
          var x1;
          if (k1 == -d || k1 != d && v1[k1_offset - 1] < v1[k1_offset + 1]) {
            x1 = v1[k1_offset + 1];
          } else {
            x1 = v1[k1_offset - 1] + 1;
          }
          var y1 = x1 - k1;
          while (x1 < text1_length && y1 < text2_length && text1.charAt(x1) == text2.charAt(y1)) {
            x1++;
            y1++;
          }
          v1[k1_offset] = x1;
          if (x1 > text1_length) {
            k1end += 2;
          } else if (y1 > text2_length) {
            k1start += 2;
          } else if (front) {
            var k2_offset = v_offset + delta - k1;
            if (k2_offset >= 0 && k2_offset < v_length && v2[k2_offset] != -1) {
              var x22 = text1_length - v2[k2_offset];
              if (x1 >= x22) {
                return this.diff_bisectSplit_(text1, text2, x1, y1, deadline);
              }
            }
          }
        }
        for (var k2 = -d + k2start; k2 <= d - k2end; k2 += 2) {
          var k2_offset = v_offset + k2;
          var x22;
          if (k2 == -d || k2 != d && v2[k2_offset - 1] < v2[k2_offset + 1]) {
            x22 = v2[k2_offset + 1];
          } else {
            x22 = v2[k2_offset - 1] + 1;
          }
          var y2 = x22 - k2;
          while (x22 < text1_length && y2 < text2_length && text1.charAt(text1_length - x22 - 1) == text2.charAt(text2_length - y2 - 1)) {
            x22++;
            y2++;
          }
          v2[k2_offset] = x22;
          if (x22 > text1_length) {
            k2end += 2;
          } else if (y2 > text2_length) {
            k2start += 2;
          } else if (!front) {
            var k1_offset = v_offset + delta - k2;
            if (k1_offset >= 0 && k1_offset < v_length && v1[k1_offset] != -1) {
              var x1 = v1[k1_offset];
              var y1 = v_offset + x1 - k1_offset;
              x22 = text1_length - x22;
              if (x1 >= x22) {
                return this.diff_bisectSplit_(text1, text2, x1, y1, deadline);
              }
            }
          }
        }
      }
      return [
        new diff_match_patch4.Diff(DIFF_DELETE, text1),
        new diff_match_patch4.Diff(DIFF_INSERT, text2)
      ];
    };
    diff_match_patch4.prototype.diff_bisectSplit_ = function(text1, text2, x2, y, deadline) {
      var text1a = text1.substring(0, x2);
      var text2a = text2.substring(0, y);
      var text1b = text1.substring(x2);
      var text2b = text2.substring(y);
      var diffs = this.diff_main(text1a, text2a, false, deadline);
      var diffsb = this.diff_main(text1b, text2b, false, deadline);
      return diffs.concat(diffsb);
    };
    diff_match_patch4.prototype.diff_linesToChars_ = function(text1, text2) {
      var lineArray = [];
      var lineHash = {};
      lineArray[0] = "";
      function diff_linesToCharsMunge_(text) {
        var chars = "";
        var lineStart = 0;
        var lineEnd = -1;
        var lineArrayLength = lineArray.length;
        while (lineEnd < text.length - 1) {
          lineEnd = text.indexOf("\n", lineStart);
          if (lineEnd == -1) {
            lineEnd = text.length - 1;
          }
          var line = text.substring(lineStart, lineEnd + 1);
          if (lineHash.hasOwnProperty ? lineHash.hasOwnProperty(line) : lineHash[line] !== void 0) {
            chars += String.fromCharCode(lineHash[line]);
          } else {
            if (lineArrayLength == maxLines) {
              line = text.substring(lineStart);
              lineEnd = text.length;
            }
            chars += String.fromCharCode(lineArrayLength);
            lineHash[line] = lineArrayLength;
            lineArray[lineArrayLength++] = line;
          }
          lineStart = lineEnd + 1;
        }
        return chars;
      }
      var maxLines = 4e4;
      var chars1 = diff_linesToCharsMunge_(text1);
      maxLines = 65535;
      var chars2 = diff_linesToCharsMunge_(text2);
      return { chars1, chars2, lineArray };
    };
    diff_match_patch4.prototype.diff_charsToLines_ = function(diffs, lineArray) {
      for (var i2 = 0; i2 < diffs.length; i2++) {
        var chars = diffs[i2][1];
        var text = [];
        for (var j = 0; j < chars.length; j++) {
          text[j] = lineArray[chars.charCodeAt(j)];
        }
        diffs[i2][1] = text.join("");
      }
    };
    diff_match_patch4.prototype.diff_commonPrefix = function(text1, text2) {
      if (!text1 || !text2 || text1.charAt(0) != text2.charAt(0)) {
        return 0;
      }
      var pointermin = 0;
      var pointermax = Math.min(text1.length, text2.length);
      var pointermid = pointermax;
      var pointerstart = 0;
      while (pointermin < pointermid) {
        if (text1.substring(pointerstart, pointermid) == text2.substring(pointerstart, pointermid)) {
          pointermin = pointermid;
          pointerstart = pointermin;
        } else {
          pointermax = pointermid;
        }
        pointermid = Math.floor((pointermax - pointermin) / 2 + pointermin);
      }
      return pointermid;
    };
    diff_match_patch4.prototype.diff_commonSuffix = function(text1, text2) {
      if (!text1 || !text2 || text1.charAt(text1.length - 1) != text2.charAt(text2.length - 1)) {
        return 0;
      }
      var pointermin = 0;
      var pointermax = Math.min(text1.length, text2.length);
      var pointermid = pointermax;
      var pointerend = 0;
      while (pointermin < pointermid) {
        if (text1.substring(text1.length - pointermid, text1.length - pointerend) == text2.substring(text2.length - pointermid, text2.length - pointerend)) {
          pointermin = pointermid;
          pointerend = pointermin;
        } else {
          pointermax = pointermid;
        }
        pointermid = Math.floor((pointermax - pointermin) / 2 + pointermin);
      }
      return pointermid;
    };
    diff_match_patch4.prototype.diff_commonOverlap_ = function(text1, text2) {
      var text1_length = text1.length;
      var text2_length = text2.length;
      if (text1_length == 0 || text2_length == 0) {
        return 0;
      }
      if (text1_length > text2_length) {
        text1 = text1.substring(text1_length - text2_length);
      } else if (text1_length < text2_length) {
        text2 = text2.substring(0, text1_length);
      }
      var text_length = Math.min(text1_length, text2_length);
      if (text1 == text2) {
        return text_length;
      }
      var best = 0;
      var length = 1;
      while (true) {
        var pattern = text1.substring(text_length - length);
        var found = text2.indexOf(pattern);
        if (found == -1) {
          return best;
        }
        length += found;
        if (found == 0 || text1.substring(text_length - length) == text2.substring(0, length)) {
          best = length;
          length++;
        }
      }
    };
    diff_match_patch4.prototype.diff_halfMatch_ = function(text1, text2) {
      if (this.Diff_Timeout <= 0) {
        return null;
      }
      var longtext = text1.length > text2.length ? text1 : text2;
      var shorttext = text1.length > text2.length ? text2 : text1;
      if (longtext.length < 4 || shorttext.length * 2 < longtext.length) {
        return null;
      }
      var dmp = this;
      function diff_halfMatchI_(longtext2, shorttext2, i2) {
        var seed = longtext2.substring(i2, i2 + Math.floor(longtext2.length / 4));
        var j = -1;
        var best_common = "";
        var best_longtext_a, best_longtext_b, best_shorttext_a, best_shorttext_b;
        while ((j = shorttext2.indexOf(seed, j + 1)) != -1) {
          var prefixLength = dmp.diff_commonPrefix(
            longtext2.substring(i2),
            shorttext2.substring(j)
          );
          var suffixLength = dmp.diff_commonSuffix(
            longtext2.substring(0, i2),
            shorttext2.substring(0, j)
          );
          if (best_common.length < suffixLength + prefixLength) {
            best_common = shorttext2.substring(j - suffixLength, j) + shorttext2.substring(j, j + prefixLength);
            best_longtext_a = longtext2.substring(0, i2 - suffixLength);
            best_longtext_b = longtext2.substring(i2 + prefixLength);
            best_shorttext_a = shorttext2.substring(0, j - suffixLength);
            best_shorttext_b = shorttext2.substring(j + prefixLength);
          }
        }
        if (best_common.length * 2 >= longtext2.length) {
          return [
            best_longtext_a,
            best_longtext_b,
            best_shorttext_a,
            best_shorttext_b,
            best_common
          ];
        } else {
          return null;
        }
      }
      var hm1 = diff_halfMatchI_(
        longtext,
        shorttext,
        Math.ceil(longtext.length / 4)
      );
      var hm2 = diff_halfMatchI_(
        longtext,
        shorttext,
        Math.ceil(longtext.length / 2)
      );
      var hm;
      if (!hm1 && !hm2) {
        return null;
      } else if (!hm2) {
        hm = hm1;
      } else if (!hm1) {
        hm = hm2;
      } else {
        hm = hm1[4].length > hm2[4].length ? hm1 : hm2;
      }
      var text1_a, text1_b, text2_a, text2_b;
      if (text1.length > text2.length) {
        text1_a = hm[0];
        text1_b = hm[1];
        text2_a = hm[2];
        text2_b = hm[3];
      } else {
        text2_a = hm[0];
        text2_b = hm[1];
        text1_a = hm[2];
        text1_b = hm[3];
      }
      var mid_common = hm[4];
      return [text1_a, text1_b, text2_a, text2_b, mid_common];
    };
    diff_match_patch4.prototype.diff_cleanupSemantic = function(diffs) {
      var changes = false;
      var equalities = [];
      var equalitiesLength = 0;
      var lastEquality = null;
      var pointer = 0;
      var length_insertions1 = 0;
      var length_deletions1 = 0;
      var length_insertions2 = 0;
      var length_deletions2 = 0;
      while (pointer < diffs.length) {
        if (diffs[pointer][0] == DIFF_EQUAL) {
          equalities[equalitiesLength++] = pointer;
          length_insertions1 = length_insertions2;
          length_deletions1 = length_deletions2;
          length_insertions2 = 0;
          length_deletions2 = 0;
          lastEquality = diffs[pointer][1];
        } else {
          if (diffs[pointer][0] == DIFF_INSERT) {
            length_insertions2 += diffs[pointer][1].length;
          } else {
            length_deletions2 += diffs[pointer][1].length;
          }
          if (lastEquality && lastEquality.length <= Math.max(length_insertions1, length_deletions1) && lastEquality.length <= Math.max(
            length_insertions2,
            length_deletions2
          )) {
            diffs.splice(
              equalities[equalitiesLength - 1],
              0,
              new diff_match_patch4.Diff(DIFF_DELETE, lastEquality)
            );
            diffs[equalities[equalitiesLength - 1] + 1][0] = DIFF_INSERT;
            equalitiesLength--;
            equalitiesLength--;
            pointer = equalitiesLength > 0 ? equalities[equalitiesLength - 1] : -1;
            length_insertions1 = 0;
            length_deletions1 = 0;
            length_insertions2 = 0;
            length_deletions2 = 0;
            lastEquality = null;
            changes = true;
          }
        }
        pointer++;
      }
      if (changes) {
        this.diff_cleanupMerge(diffs);
      }
      this.diff_cleanupSemanticLossless(diffs);
      pointer = 1;
      while (pointer < diffs.length) {
        if (diffs[pointer - 1][0] == DIFF_DELETE && diffs[pointer][0] == DIFF_INSERT) {
          var deletion = diffs[pointer - 1][1];
          var insertion = diffs[pointer][1];
          var overlap_length1 = this.diff_commonOverlap_(deletion, insertion);
          var overlap_length2 = this.diff_commonOverlap_(insertion, deletion);
          if (overlap_length1 >= overlap_length2) {
            if (overlap_length1 >= deletion.length / 2 || overlap_length1 >= insertion.length / 2) {
              diffs.splice(pointer, 0, new diff_match_patch4.Diff(
                DIFF_EQUAL,
                insertion.substring(0, overlap_length1)
              ));
              diffs[pointer - 1][1] = deletion.substring(0, deletion.length - overlap_length1);
              diffs[pointer + 1][1] = insertion.substring(overlap_length1);
              pointer++;
            }
          } else {
            if (overlap_length2 >= deletion.length / 2 || overlap_length2 >= insertion.length / 2) {
              diffs.splice(pointer, 0, new diff_match_patch4.Diff(
                DIFF_EQUAL,
                deletion.substring(0, overlap_length2)
              ));
              diffs[pointer - 1][0] = DIFF_INSERT;
              diffs[pointer - 1][1] = insertion.substring(0, insertion.length - overlap_length2);
              diffs[pointer + 1][0] = DIFF_DELETE;
              diffs[pointer + 1][1] = deletion.substring(overlap_length2);
              pointer++;
            }
          }
          pointer++;
        }
        pointer++;
      }
    };
    diff_match_patch4.prototype.diff_cleanupSemanticLossless = function(diffs) {
      function diff_cleanupSemanticScore_(one, two) {
        if (!one || !two) {
          return 6;
        }
        var char1 = one.charAt(one.length - 1);
        var char2 = two.charAt(0);
        var nonAlphaNumeric1 = char1.match(diff_match_patch4.nonAlphaNumericRegex_);
        var nonAlphaNumeric2 = char2.match(diff_match_patch4.nonAlphaNumericRegex_);
        var whitespace1 = nonAlphaNumeric1 && char1.match(diff_match_patch4.whitespaceRegex_);
        var whitespace2 = nonAlphaNumeric2 && char2.match(diff_match_patch4.whitespaceRegex_);
        var lineBreak1 = whitespace1 && char1.match(diff_match_patch4.linebreakRegex_);
        var lineBreak2 = whitespace2 && char2.match(diff_match_patch4.linebreakRegex_);
        var blankLine1 = lineBreak1 && one.match(diff_match_patch4.blanklineEndRegex_);
        var blankLine2 = lineBreak2 && two.match(diff_match_patch4.blanklineStartRegex_);
        if (blankLine1 || blankLine2) {
          return 5;
        } else if (lineBreak1 || lineBreak2) {
          return 4;
        } else if (nonAlphaNumeric1 && !whitespace1 && whitespace2) {
          return 3;
        } else if (whitespace1 || whitespace2) {
          return 2;
        } else if (nonAlphaNumeric1 || nonAlphaNumeric2) {
          return 1;
        }
        return 0;
      }
      var pointer = 1;
      while (pointer < diffs.length - 1) {
        if (diffs[pointer - 1][0] == DIFF_EQUAL && diffs[pointer + 1][0] == DIFF_EQUAL) {
          var equality1 = diffs[pointer - 1][1];
          var edit = diffs[pointer][1];
          var equality2 = diffs[pointer + 1][1];
          var commonOffset = this.diff_commonSuffix(equality1, edit);
          if (commonOffset) {
            var commonString = edit.substring(edit.length - commonOffset);
            equality1 = equality1.substring(0, equality1.length - commonOffset);
            edit = commonString + edit.substring(0, edit.length - commonOffset);
            equality2 = commonString + equality2;
          }
          var bestEquality1 = equality1;
          var bestEdit = edit;
          var bestEquality2 = equality2;
          var bestScore = diff_cleanupSemanticScore_(equality1, edit) + diff_cleanupSemanticScore_(edit, equality2);
          while (edit.charAt(0) === equality2.charAt(0)) {
            equality1 += edit.charAt(0);
            edit = edit.substring(1) + equality2.charAt(0);
            equality2 = equality2.substring(1);
            var score = diff_cleanupSemanticScore_(equality1, edit) + diff_cleanupSemanticScore_(edit, equality2);
            if (score >= bestScore) {
              bestScore = score;
              bestEquality1 = equality1;
              bestEdit = edit;
              bestEquality2 = equality2;
            }
          }
          if (diffs[pointer - 1][1] != bestEquality1) {
            if (bestEquality1) {
              diffs[pointer - 1][1] = bestEquality1;
            } else {
              diffs.splice(pointer - 1, 1);
              pointer--;
            }
            diffs[pointer][1] = bestEdit;
            if (bestEquality2) {
              diffs[pointer + 1][1] = bestEquality2;
            } else {
              diffs.splice(pointer + 1, 1);
              pointer--;
            }
          }
        }
        pointer++;
      }
    };
    diff_match_patch4.nonAlphaNumericRegex_ = /[^a-zA-Z0-9]/;
    diff_match_patch4.whitespaceRegex_ = /\s/;
    diff_match_patch4.linebreakRegex_ = /[\r\n]/;
    diff_match_patch4.blanklineEndRegex_ = /\n\r?\n$/;
    diff_match_patch4.blanklineStartRegex_ = /^\r?\n\r?\n/;
    diff_match_patch4.prototype.diff_cleanupEfficiency = function(diffs) {
      var changes = false;
      var equalities = [];
      var equalitiesLength = 0;
      var lastEquality = null;
      var pointer = 0;
      var pre_ins = false;
      var pre_del = false;
      var post_ins = false;
      var post_del = false;
      while (pointer < diffs.length) {
        if (diffs[pointer][0] == DIFF_EQUAL) {
          if (diffs[pointer][1].length < this.Diff_EditCost && (post_ins || post_del)) {
            equalities[equalitiesLength++] = pointer;
            pre_ins = post_ins;
            pre_del = post_del;
            lastEquality = diffs[pointer][1];
          } else {
            equalitiesLength = 0;
            lastEquality = null;
          }
          post_ins = post_del = false;
        } else {
          if (diffs[pointer][0] == DIFF_DELETE) {
            post_del = true;
          } else {
            post_ins = true;
          }
          if (lastEquality && (pre_ins && pre_del && post_ins && post_del || lastEquality.length < this.Diff_EditCost / 2 && pre_ins + pre_del + post_ins + post_del == 3)) {
            diffs.splice(
              equalities[equalitiesLength - 1],
              0,
              new diff_match_patch4.Diff(DIFF_DELETE, lastEquality)
            );
            diffs[equalities[equalitiesLength - 1] + 1][0] = DIFF_INSERT;
            equalitiesLength--;
            lastEquality = null;
            if (pre_ins && pre_del) {
              post_ins = post_del = true;
              equalitiesLength = 0;
            } else {
              equalitiesLength--;
              pointer = equalitiesLength > 0 ? equalities[equalitiesLength - 1] : -1;
              post_ins = post_del = false;
            }
            changes = true;
          }
        }
        pointer++;
      }
      if (changes) {
        this.diff_cleanupMerge(diffs);
      }
    };
    diff_match_patch4.prototype.diff_cleanupMerge = function(diffs) {
      diffs.push(new diff_match_patch4.Diff(DIFF_EQUAL, ""));
      var pointer = 0;
      var count_delete = 0;
      var count_insert = 0;
      var text_delete = "";
      var text_insert = "";
      var commonlength;
      while (pointer < diffs.length) {
        switch (diffs[pointer][0]) {
          case DIFF_INSERT:
            count_insert++;
            text_insert += diffs[pointer][1];
            pointer++;
            break;
          case DIFF_DELETE:
            count_delete++;
            text_delete += diffs[pointer][1];
            pointer++;
            break;
          case DIFF_EQUAL:
            if (count_delete + count_insert > 1) {
              if (count_delete !== 0 && count_insert !== 0) {
                commonlength = this.diff_commonPrefix(text_insert, text_delete);
                if (commonlength !== 0) {
                  if (pointer - count_delete - count_insert > 0 && diffs[pointer - count_delete - count_insert - 1][0] == DIFF_EQUAL) {
                    diffs[pointer - count_delete - count_insert - 1][1] += text_insert.substring(0, commonlength);
                  } else {
                    diffs.splice(0, 0, new diff_match_patch4.Diff(
                      DIFF_EQUAL,
                      text_insert.substring(0, commonlength)
                    ));
                    pointer++;
                  }
                  text_insert = text_insert.substring(commonlength);
                  text_delete = text_delete.substring(commonlength);
                }
                commonlength = this.diff_commonSuffix(text_insert, text_delete);
                if (commonlength !== 0) {
                  diffs[pointer][1] = text_insert.substring(text_insert.length - commonlength) + diffs[pointer][1];
                  text_insert = text_insert.substring(0, text_insert.length - commonlength);
                  text_delete = text_delete.substring(0, text_delete.length - commonlength);
                }
              }
              pointer -= count_delete + count_insert;
              diffs.splice(pointer, count_delete + count_insert);
              if (text_delete.length) {
                diffs.splice(
                  pointer,
                  0,
                  new diff_match_patch4.Diff(DIFF_DELETE, text_delete)
                );
                pointer++;
              }
              if (text_insert.length) {
                diffs.splice(
                  pointer,
                  0,
                  new diff_match_patch4.Diff(DIFF_INSERT, text_insert)
                );
                pointer++;
              }
              pointer++;
            } else if (pointer !== 0 && diffs[pointer - 1][0] == DIFF_EQUAL) {
              diffs[pointer - 1][1] += diffs[pointer][1];
              diffs.splice(pointer, 1);
            } else {
              pointer++;
            }
            count_insert = 0;
            count_delete = 0;
            text_delete = "";
            text_insert = "";
            break;
        }
      }
      if (diffs[diffs.length - 1][1] === "") {
        diffs.pop();
      }
      var changes = false;
      pointer = 1;
      while (pointer < diffs.length - 1) {
        if (diffs[pointer - 1][0] == DIFF_EQUAL && diffs[pointer + 1][0] == DIFF_EQUAL) {
          if (diffs[pointer][1].substring(diffs[pointer][1].length - diffs[pointer - 1][1].length) == diffs[pointer - 1][1]) {
            diffs[pointer][1] = diffs[pointer - 1][1] + diffs[pointer][1].substring(0, diffs[pointer][1].length - diffs[pointer - 1][1].length);
            diffs[pointer + 1][1] = diffs[pointer - 1][1] + diffs[pointer + 1][1];
            diffs.splice(pointer - 1, 1);
            changes = true;
          } else if (diffs[pointer][1].substring(0, diffs[pointer + 1][1].length) == diffs[pointer + 1][1]) {
            diffs[pointer - 1][1] += diffs[pointer + 1][1];
            diffs[pointer][1] = diffs[pointer][1].substring(diffs[pointer + 1][1].length) + diffs[pointer + 1][1];
            diffs.splice(pointer + 1, 1);
            changes = true;
          }
        }
        pointer++;
      }
      if (changes) {
        this.diff_cleanupMerge(diffs);
      }
    };
    diff_match_patch4.prototype.diff_xIndex = function(diffs, loc) {
      var chars1 = 0;
      var chars2 = 0;
      var last_chars1 = 0;
      var last_chars2 = 0;
      var x2;
      for (x2 = 0; x2 < diffs.length; x2++) {
        if (diffs[x2][0] !== DIFF_INSERT) {
          chars1 += diffs[x2][1].length;
        }
        if (diffs[x2][0] !== DIFF_DELETE) {
          chars2 += diffs[x2][1].length;
        }
        if (chars1 > loc) {
          break;
        }
        last_chars1 = chars1;
        last_chars2 = chars2;
      }
      if (diffs.length != x2 && diffs[x2][0] === DIFF_DELETE) {
        return last_chars2;
      }
      return last_chars2 + (loc - last_chars1);
    };
    diff_match_patch4.prototype.diff_prettyHtml = function(diffs) {
      var html = [];
      var pattern_amp = /&/g;
      var pattern_lt = /</g;
      var pattern_gt = />/g;
      var pattern_para = /\n/g;
      for (var x2 = 0; x2 < diffs.length; x2++) {
        var op = diffs[x2][0];
        var data = diffs[x2][1];
        var text = data.replace(pattern_amp, "&amp;").replace(pattern_lt, "&lt;").replace(pattern_gt, "&gt;").replace(pattern_para, "&para;<br>");
        switch (op) {
          case DIFF_INSERT:
            html[x2] = '<ins style="background:#e6ffe6;">' + text + "</ins>";
            break;
          case DIFF_DELETE:
            html[x2] = '<del style="background:#ffe6e6;">' + text + "</del>";
            break;
          case DIFF_EQUAL:
            html[x2] = "<span>" + text + "</span>";
            break;
        }
      }
      return html.join("");
    };
    diff_match_patch4.prototype.diff_text1 = function(diffs) {
      var text = [];
      for (var x2 = 0; x2 < diffs.length; x2++) {
        if (diffs[x2][0] !== DIFF_INSERT) {
          text[x2] = diffs[x2][1];
        }
      }
      return text.join("");
    };
    diff_match_patch4.prototype.diff_text2 = function(diffs) {
      var text = [];
      for (var x2 = 0; x2 < diffs.length; x2++) {
        if (diffs[x2][0] !== DIFF_DELETE) {
          text[x2] = diffs[x2][1];
        }
      }
      return text.join("");
    };
    diff_match_patch4.prototype.diff_levenshtein = function(diffs) {
      var levenshtein = 0;
      var insertions = 0;
      var deletions = 0;
      for (var x2 = 0; x2 < diffs.length; x2++) {
        var op = diffs[x2][0];
        var data = diffs[x2][1];
        switch (op) {
          case DIFF_INSERT:
            insertions += data.length;
            break;
          case DIFF_DELETE:
            deletions += data.length;
            break;
          case DIFF_EQUAL:
            levenshtein += Math.max(insertions, deletions);
            insertions = 0;
            deletions = 0;
            break;
        }
      }
      levenshtein += Math.max(insertions, deletions);
      return levenshtein;
    };
    diff_match_patch4.prototype.diff_toDelta = function(diffs) {
      var text = [];
      for (var x2 = 0; x2 < diffs.length; x2++) {
        switch (diffs[x2][0]) {
          case DIFF_INSERT:
            text[x2] = "+" + encodeURI(diffs[x2][1]);
            break;
          case DIFF_DELETE:
            text[x2] = "-" + diffs[x2][1].length;
            break;
          case DIFF_EQUAL:
            text[x2] = "=" + diffs[x2][1].length;
            break;
        }
      }
      return text.join("	").replace(/%20/g, " ");
    };
    diff_match_patch4.prototype.diff_fromDelta = function(text1, delta) {
      var diffs = [];
      var diffsLength = 0;
      var pointer = 0;
      var tokens = delta.split(/\t/g);
      for (var x2 = 0; x2 < tokens.length; x2++) {
        var param = tokens[x2].substring(1);
        switch (tokens[x2].charAt(0)) {
          case "+":
            try {
              diffs[diffsLength++] = new diff_match_patch4.Diff(DIFF_INSERT, decodeURI(param));
            } catch (ex) {
              throw new Error("Illegal escape in diff_fromDelta: " + param);
            }
            break;
          case "-":
          // Fall through.
          case "=":
            var n = parseInt(param, 10);
            if (isNaN(n) || n < 0) {
              throw new Error("Invalid number in diff_fromDelta: " + param);
            }
            var text = text1.substring(pointer, pointer += n);
            if (tokens[x2].charAt(0) == "=") {
              diffs[diffsLength++] = new diff_match_patch4.Diff(DIFF_EQUAL, text);
            } else {
              diffs[diffsLength++] = new diff_match_patch4.Diff(DIFF_DELETE, text);
            }
            break;
          default:
            if (tokens[x2]) {
              throw new Error("Invalid diff operation in diff_fromDelta: " + tokens[x2]);
            }
        }
      }
      if (pointer != text1.length) {
        throw new Error("Delta length (" + pointer + ") does not equal source text length (" + text1.length + ").");
      }
      return diffs;
    };
    diff_match_patch4.prototype.match_main = function(text, pattern, loc) {
      if (text == null || pattern == null || loc == null) {
        throw new Error("Null input. (match_main)");
      }
      loc = Math.max(0, Math.min(loc, text.length));
      if (text == pattern) {
        return 0;
      } else if (!text.length) {
        return -1;
      } else if (text.substring(loc, loc + pattern.length) == pattern) {
        return loc;
      } else {
        return this.match_bitap_(text, pattern, loc);
      }
    };
    diff_match_patch4.prototype.match_bitap_ = function(text, pattern, loc) {
      if (pattern.length > this.Match_MaxBits) {
        throw new Error("Pattern too long for this browser.");
      }
      var s = this.match_alphabet_(pattern);
      var dmp = this;
      function match_bitapScore_(e, x2) {
        var accuracy = e / pattern.length;
        var proximity = Math.abs(loc - x2);
        if (!dmp.Match_Distance) {
          return proximity ? 1 : accuracy;
        }
        return accuracy + proximity / dmp.Match_Distance;
      }
      var score_threshold = this.Match_Threshold;
      var best_loc = text.indexOf(pattern, loc);
      if (best_loc != -1) {
        score_threshold = Math.min(match_bitapScore_(0, best_loc), score_threshold);
        best_loc = text.lastIndexOf(pattern, loc + pattern.length);
        if (best_loc != -1) {
          score_threshold = Math.min(match_bitapScore_(0, best_loc), score_threshold);
        }
      }
      var matchmask = 1 << pattern.length - 1;
      best_loc = -1;
      var bin_min, bin_mid;
      var bin_max = pattern.length + text.length;
      var last_rd;
      for (var d = 0; d < pattern.length; d++) {
        bin_min = 0;
        bin_mid = bin_max;
        while (bin_min < bin_mid) {
          if (match_bitapScore_(d, loc + bin_mid) <= score_threshold) {
            bin_min = bin_mid;
          } else {
            bin_max = bin_mid;
          }
          bin_mid = Math.floor((bin_max - bin_min) / 2 + bin_min);
        }
        bin_max = bin_mid;
        var start = Math.max(1, loc - bin_mid + 1);
        var finish = Math.min(loc + bin_mid, text.length) + pattern.length;
        var rd = Array(finish + 2);
        rd[finish + 1] = (1 << d) - 1;
        for (var j = finish; j >= start; j--) {
          var charMatch = s[text.charAt(j - 1)];
          if (d === 0) {
            rd[j] = (rd[j + 1] << 1 | 1) & charMatch;
          } else {
            rd[j] = (rd[j + 1] << 1 | 1) & charMatch | ((last_rd[j + 1] | last_rd[j]) << 1 | 1) | last_rd[j + 1];
          }
          if (rd[j] & matchmask) {
            var score = match_bitapScore_(d, j - 1);
            if (score <= score_threshold) {
              score_threshold = score;
              best_loc = j - 1;
              if (best_loc > loc) {
                start = Math.max(1, 2 * loc - best_loc);
              } else {
                break;
              }
            }
          }
        }
        if (match_bitapScore_(d + 1, loc) > score_threshold) {
          break;
        }
        last_rd = rd;
      }
      return best_loc;
    };
    diff_match_patch4.prototype.match_alphabet_ = function(pattern) {
      var s = {};
      for (var i2 = 0; i2 < pattern.length; i2++) {
        s[pattern.charAt(i2)] = 0;
      }
      for (var i2 = 0; i2 < pattern.length; i2++) {
        s[pattern.charAt(i2)] |= 1 << pattern.length - i2 - 1;
      }
      return s;
    };
    diff_match_patch4.prototype.patch_addContext_ = function(patch, text) {
      if (text.length == 0) {
        return;
      }
      if (patch.start2 === null) {
        throw Error("patch not initialized");
      }
      var pattern = text.substring(patch.start2, patch.start2 + patch.length1);
      var padding = 0;
      while (text.indexOf(pattern) != text.lastIndexOf(pattern) && pattern.length < this.Match_MaxBits - this.Patch_Margin - this.Patch_Margin) {
        padding += this.Patch_Margin;
        pattern = text.substring(
          patch.start2 - padding,
          patch.start2 + patch.length1 + padding
        );
      }
      padding += this.Patch_Margin;
      var prefix = text.substring(patch.start2 - padding, patch.start2);
      if (prefix) {
        patch.diffs.unshift(new diff_match_patch4.Diff(DIFF_EQUAL, prefix));
      }
      var suffix = text.substring(
        patch.start2 + patch.length1,
        patch.start2 + patch.length1 + padding
      );
      if (suffix) {
        patch.diffs.push(new diff_match_patch4.Diff(DIFF_EQUAL, suffix));
      }
      patch.start1 -= prefix.length;
      patch.start2 -= prefix.length;
      patch.length1 += prefix.length + suffix.length;
      patch.length2 += prefix.length + suffix.length;
    };
    diff_match_patch4.prototype.patch_make = function(a, opt_b, opt_c) {
      var text1, diffs;
      if (typeof a == "string" && typeof opt_b == "string" && typeof opt_c == "undefined") {
        text1 = /** @type {string} */
        a;
        diffs = this.diff_main(
          text1,
          /** @type {string} */
          opt_b,
          true
        );
        if (diffs.length > 2) {
          this.diff_cleanupSemantic(diffs);
          this.diff_cleanupEfficiency(diffs);
        }
      } else if (a && typeof a == "object" && typeof opt_b == "undefined" && typeof opt_c == "undefined") {
        diffs = /** @type {!Array.<!diff_match_patch.Diff>} */
        a;
        text1 = this.diff_text1(diffs);
      } else if (typeof a == "string" && opt_b && typeof opt_b == "object" && typeof opt_c == "undefined") {
        text1 = /** @type {string} */
        a;
        diffs = /** @type {!Array.<!diff_match_patch.Diff>} */
        opt_b;
      } else if (typeof a == "string" && typeof opt_b == "string" && opt_c && typeof opt_c == "object") {
        text1 = /** @type {string} */
        a;
        diffs = /** @type {!Array.<!diff_match_patch.Diff>} */
        opt_c;
      } else {
        throw new Error("Unknown call format to patch_make.");
      }
      if (diffs.length === 0) {
        return [];
      }
      var patches = [];
      var patch = new diff_match_patch4.patch_obj();
      var patchDiffLength = 0;
      var char_count1 = 0;
      var char_count2 = 0;
      var prepatch_text = text1;
      var postpatch_text = text1;
      for (var x2 = 0; x2 < diffs.length; x2++) {
        var diff_type = diffs[x2][0];
        var diff_text = diffs[x2][1];
        if (!patchDiffLength && diff_type !== DIFF_EQUAL) {
          patch.start1 = char_count1;
          patch.start2 = char_count2;
        }
        switch (diff_type) {
          case DIFF_INSERT:
            patch.diffs[patchDiffLength++] = diffs[x2];
            patch.length2 += diff_text.length;
            postpatch_text = postpatch_text.substring(0, char_count2) + diff_text + postpatch_text.substring(char_count2);
            break;
          case DIFF_DELETE:
            patch.length1 += diff_text.length;
            patch.diffs[patchDiffLength++] = diffs[x2];
            postpatch_text = postpatch_text.substring(0, char_count2) + postpatch_text.substring(char_count2 + diff_text.length);
            break;
          case DIFF_EQUAL:
            if (diff_text.length <= 2 * this.Patch_Margin && patchDiffLength && diffs.length != x2 + 1) {
              patch.diffs[patchDiffLength++] = diffs[x2];
              patch.length1 += diff_text.length;
              patch.length2 += diff_text.length;
            } else if (diff_text.length >= 2 * this.Patch_Margin) {
              if (patchDiffLength) {
                this.patch_addContext_(patch, prepatch_text);
                patches.push(patch);
                patch = new diff_match_patch4.patch_obj();
                patchDiffLength = 0;
                prepatch_text = postpatch_text;
                char_count1 = char_count2;
              }
            }
            break;
        }
        if (diff_type !== DIFF_INSERT) {
          char_count1 += diff_text.length;
        }
        if (diff_type !== DIFF_DELETE) {
          char_count2 += diff_text.length;
        }
      }
      if (patchDiffLength) {
        this.patch_addContext_(patch, prepatch_text);
        patches.push(patch);
      }
      return patches;
    };
    diff_match_patch4.prototype.patch_deepCopy = function(patches) {
      var patchesCopy = [];
      for (var x2 = 0; x2 < patches.length; x2++) {
        var patch = patches[x2];
        var patchCopy = new diff_match_patch4.patch_obj();
        patchCopy.diffs = [];
        for (var y = 0; y < patch.diffs.length; y++) {
          patchCopy.diffs[y] = new diff_match_patch4.Diff(patch.diffs[y][0], patch.diffs[y][1]);
        }
        patchCopy.start1 = patch.start1;
        patchCopy.start2 = patch.start2;
        patchCopy.length1 = patch.length1;
        patchCopy.length2 = patch.length2;
        patchesCopy[x2] = patchCopy;
      }
      return patchesCopy;
    };
    diff_match_patch4.prototype.patch_apply = function(patches, text) {
      if (patches.length == 0) {
        return [text, []];
      }
      patches = this.patch_deepCopy(patches);
      var nullPadding = this.patch_addPadding(patches);
      text = nullPadding + text + nullPadding;
      this.patch_splitMax(patches);
      var delta = 0;
      var results = [];
      for (var x2 = 0; x2 < patches.length; x2++) {
        var expected_loc = patches[x2].start2 + delta;
        var text1 = this.diff_text1(patches[x2].diffs);
        var start_loc;
        var end_loc = -1;
        if (text1.length > this.Match_MaxBits) {
          start_loc = this.match_main(
            text,
            text1.substring(0, this.Match_MaxBits),
            expected_loc
          );
          if (start_loc != -1) {
            end_loc = this.match_main(
              text,
              text1.substring(text1.length - this.Match_MaxBits),
              expected_loc + text1.length - this.Match_MaxBits
            );
            if (end_loc == -1 || start_loc >= end_loc) {
              start_loc = -1;
            }
          }
        } else {
          start_loc = this.match_main(text, text1, expected_loc);
        }
        if (start_loc == -1) {
          results[x2] = false;
          delta -= patches[x2].length2 - patches[x2].length1;
        } else {
          results[x2] = true;
          delta = start_loc - expected_loc;
          var text2;
          if (end_loc == -1) {
            text2 = text.substring(start_loc, start_loc + text1.length);
          } else {
            text2 = text.substring(start_loc, end_loc + this.Match_MaxBits);
          }
          if (text1 == text2) {
            text = text.substring(0, start_loc) + this.diff_text2(patches[x2].diffs) + text.substring(start_loc + text1.length);
          } else {
            var diffs = this.diff_main(text1, text2, false);
            if (text1.length > this.Match_MaxBits && this.diff_levenshtein(diffs) / text1.length > this.Patch_DeleteThreshold) {
              results[x2] = false;
            } else {
              this.diff_cleanupSemanticLossless(diffs);
              var index1 = 0;
              var index2;
              for (var y = 0; y < patches[x2].diffs.length; y++) {
                var mod = patches[x2].diffs[y];
                if (mod[0] !== DIFF_EQUAL) {
                  index2 = this.diff_xIndex(diffs, index1);
                }
                if (mod[0] === DIFF_INSERT) {
                  text = text.substring(0, start_loc + index2) + mod[1] + text.substring(start_loc + index2);
                } else if (mod[0] === DIFF_DELETE) {
                  text = text.substring(0, start_loc + index2) + text.substring(start_loc + this.diff_xIndex(
                    diffs,
                    index1 + mod[1].length
                  ));
                }
                if (mod[0] !== DIFF_DELETE) {
                  index1 += mod[1].length;
                }
              }
            }
          }
        }
      }
      text = text.substring(nullPadding.length, text.length - nullPadding.length);
      return [text, results];
    };
    diff_match_patch4.prototype.patch_addPadding = function(patches) {
      var paddingLength = this.Patch_Margin;
      var nullPadding = "";
      for (var x2 = 1; x2 <= paddingLength; x2++) {
        nullPadding += String.fromCharCode(x2);
      }
      for (var x2 = 0; x2 < patches.length; x2++) {
        patches[x2].start1 += paddingLength;
        patches[x2].start2 += paddingLength;
      }
      var patch = patches[0];
      var diffs = patch.diffs;
      if (diffs.length == 0 || diffs[0][0] != DIFF_EQUAL) {
        diffs.unshift(new diff_match_patch4.Diff(DIFF_EQUAL, nullPadding));
        patch.start1 -= paddingLength;
        patch.start2 -= paddingLength;
        patch.length1 += paddingLength;
        patch.length2 += paddingLength;
      } else if (paddingLength > diffs[0][1].length) {
        var extraLength = paddingLength - diffs[0][1].length;
        diffs[0][1] = nullPadding.substring(diffs[0][1].length) + diffs[0][1];
        patch.start1 -= extraLength;
        patch.start2 -= extraLength;
        patch.length1 += extraLength;
        patch.length2 += extraLength;
      }
      patch = patches[patches.length - 1];
      diffs = patch.diffs;
      if (diffs.length == 0 || diffs[diffs.length - 1][0] != DIFF_EQUAL) {
        diffs.push(new diff_match_patch4.Diff(DIFF_EQUAL, nullPadding));
        patch.length1 += paddingLength;
        patch.length2 += paddingLength;
      } else if (paddingLength > diffs[diffs.length - 1][1].length) {
        var extraLength = paddingLength - diffs[diffs.length - 1][1].length;
        diffs[diffs.length - 1][1] += nullPadding.substring(0, extraLength);
        patch.length1 += extraLength;
        patch.length2 += extraLength;
      }
      return nullPadding;
    };
    diff_match_patch4.prototype.patch_splitMax = function(patches) {
      var patch_size = this.Match_MaxBits;
      for (var x2 = 0; x2 < patches.length; x2++) {
        if (patches[x2].length1 <= patch_size) {
          continue;
        }
        var bigpatch = patches[x2];
        patches.splice(x2--, 1);
        var start1 = bigpatch.start1;
        var start2 = bigpatch.start2;
        var precontext = "";
        while (bigpatch.diffs.length !== 0) {
          var patch = new diff_match_patch4.patch_obj();
          var empty = true;
          patch.start1 = start1 - precontext.length;
          patch.start2 = start2 - precontext.length;
          if (precontext !== "") {
            patch.length1 = patch.length2 = precontext.length;
            patch.diffs.push(new diff_match_patch4.Diff(DIFF_EQUAL, precontext));
          }
          while (bigpatch.diffs.length !== 0 && patch.length1 < patch_size - this.Patch_Margin) {
            var diff_type = bigpatch.diffs[0][0];
            var diff_text = bigpatch.diffs[0][1];
            if (diff_type === DIFF_INSERT) {
              patch.length2 += diff_text.length;
              start2 += diff_text.length;
              patch.diffs.push(bigpatch.diffs.shift());
              empty = false;
            } else if (diff_type === DIFF_DELETE && patch.diffs.length == 1 && patch.diffs[0][0] == DIFF_EQUAL && diff_text.length > 2 * patch_size) {
              patch.length1 += diff_text.length;
              start1 += diff_text.length;
              empty = false;
              patch.diffs.push(new diff_match_patch4.Diff(diff_type, diff_text));
              bigpatch.diffs.shift();
            } else {
              diff_text = diff_text.substring(
                0,
                patch_size - patch.length1 - this.Patch_Margin
              );
              patch.length1 += diff_text.length;
              start1 += diff_text.length;
              if (diff_type === DIFF_EQUAL) {
                patch.length2 += diff_text.length;
                start2 += diff_text.length;
              } else {
                empty = false;
              }
              patch.diffs.push(new diff_match_patch4.Diff(diff_type, diff_text));
              if (diff_text == bigpatch.diffs[0][1]) {
                bigpatch.diffs.shift();
              } else {
                bigpatch.diffs[0][1] = bigpatch.diffs[0][1].substring(diff_text.length);
              }
            }
          }
          precontext = this.diff_text2(patch.diffs);
          precontext = precontext.substring(precontext.length - this.Patch_Margin);
          var postcontext = this.diff_text1(bigpatch.diffs).substring(0, this.Patch_Margin);
          if (postcontext !== "") {
            patch.length1 += postcontext.length;
            patch.length2 += postcontext.length;
            if (patch.diffs.length !== 0 && patch.diffs[patch.diffs.length - 1][0] === DIFF_EQUAL) {
              patch.diffs[patch.diffs.length - 1][1] += postcontext;
            } else {
              patch.diffs.push(new diff_match_patch4.Diff(DIFF_EQUAL, postcontext));
            }
          }
          if (!empty) {
            patches.splice(++x2, 0, patch);
          }
        }
      }
    };
    diff_match_patch4.prototype.patch_toText = function(patches) {
      var text = [];
      for (var x2 = 0; x2 < patches.length; x2++) {
        text[x2] = patches[x2];
      }
      return text.join("");
    };
    diff_match_patch4.prototype.patch_fromText = function(textline) {
      var patches = [];
      if (!textline) {
        return patches;
      }
      var text = textline.split("\n");
      var textPointer = 0;
      var patchHeader = /^@@ -(\d+),?(\d*) \+(\d+),?(\d*) @@$/;
      while (textPointer < text.length) {
        var m = text[textPointer].match(patchHeader);
        if (!m) {
          throw new Error("Invalid patch string: " + text[textPointer]);
        }
        var patch = new diff_match_patch4.patch_obj();
        patches.push(patch);
        patch.start1 = parseInt(m[1], 10);
        if (m[2] === "") {
          patch.start1--;
          patch.length1 = 1;
        } else if (m[2] == "0") {
          patch.length1 = 0;
        } else {
          patch.start1--;
          patch.length1 = parseInt(m[2], 10);
        }
        patch.start2 = parseInt(m[3], 10);
        if (m[4] === "") {
          patch.start2--;
          patch.length2 = 1;
        } else if (m[4] == "0") {
          patch.length2 = 0;
        } else {
          patch.start2--;
          patch.length2 = parseInt(m[4], 10);
        }
        textPointer++;
        while (textPointer < text.length) {
          var sign = text[textPointer].charAt(0);
          try {
            var line = decodeURI(text[textPointer].substring(1));
          } catch (ex) {
            throw new Error("Illegal escape in patch_fromText: " + line);
          }
          if (sign == "-") {
            patch.diffs.push(new diff_match_patch4.Diff(DIFF_DELETE, line));
          } else if (sign == "+") {
            patch.diffs.push(new diff_match_patch4.Diff(DIFF_INSERT, line));
          } else if (sign == " ") {
            patch.diffs.push(new diff_match_patch4.Diff(DIFF_EQUAL, line));
          } else if (sign == "@") {
            break;
          } else if (sign === "") {
          } else {
            throw new Error('Invalid patch mode "' + sign + '" in: ' + line);
          }
          textPointer++;
        }
      }
      return patches;
    };
    diff_match_patch4.patch_obj = function() {
      this.diffs = [];
      this.start1 = null;
      this.start2 = null;
      this.length1 = 0;
      this.length2 = 0;
    };
    diff_match_patch4.patch_obj.prototype.toString = function() {
      var coords1, coords2;
      if (this.length1 === 0) {
        coords1 = this.start1 + ",0";
      } else if (this.length1 == 1) {
        coords1 = this.start1 + 1;
      } else {
        coords1 = this.start1 + 1 + "," + this.length1;
      }
      if (this.length2 === 0) {
        coords2 = this.start2 + ",0";
      } else if (this.length2 == 1) {
        coords2 = this.start2 + 1;
      } else {
        coords2 = this.start2 + 1 + "," + this.length2;
      }
      var text = ["@@ -" + coords1 + " +" + coords2 + " @@\n"];
      var op;
      for (var x2 = 0; x2 < this.diffs.length; x2++) {
        switch (this.diffs[x2][0]) {
          case DIFF_INSERT:
            op = "+";
            break;
          case DIFF_DELETE:
            op = "-";
            break;
          case DIFF_EQUAL:
            op = " ";
            break;
        }
        text[x2 + 1] = op + encodeURI(this.diffs[x2][1]) + "\n";
      }
      return text.join("").replace(/%20/g, " ");
    };
    module.exports = diff_match_patch4;
    module.exports["diff_match_patch"] = diff_match_patch4;
    module.exports["DIFF_DELETE"] = DIFF_DELETE;
    module.exports["DIFF_INSERT"] = DIFF_INSERT;
    module.exports["DIFF_EQUAL"] = DIFF_EQUAL;
  }
});

// server.mjs
import http from "node:http";

// node_modules/fflate/esm/index.mjs
import { createRequire } from "module";
var require2 = createRequire("/");
var _a;
var Worker;
var isMarkedAsUntransferable;
try {
  _a = require2("worker_threads"), Worker = _a.Worker, isMarkedAsUntransferable = _a.isMarkedAsUntransferable;
} catch (e) {
}
var u8 = Uint8Array;
var u16 = Uint16Array;
var i32 = Int32Array;
var fleb = new u8([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]);
var fdeb = new u8([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]);
var clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
var freb = function(eb, start) {
  var b = new u16(31);
  for (var i2 = 0; i2 < 31; ++i2) {
    b[i2] = start += 1 << eb[i2 - 1];
  }
  var r = new i32(b[30]);
  for (var i2 = 1; i2 < 30; ++i2) {
    for (var j = b[i2]; j < b[i2 + 1]; ++j) {
      r[j] = j - b[i2] << 5 | i2;
    }
  }
  return { b, r };
};
var _a = freb(fleb, 2);
var fl = _a.b;
var revfl = _a.r;
fl[28] = 258, revfl[258] = 28;
var _b = freb(fdeb, 0);
var fd = _b.b;
var revfd = _b.r;
var rev = new u16(32768);
for (i = 0; i < 32768; ++i) {
  x = (i & 43690) >> 1 | (i & 21845) << 1;
  x = (x & 52428) >> 2 | (x & 13107) << 2;
  x = (x & 61680) >> 4 | (x & 3855) << 4;
  rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
}
var x;
var i;
var hMap = (function(cd, mb, r) {
  var s = cd.length;
  var i2 = 0;
  var l = new u16(mb);
  for (; i2 < s; ++i2) {
    if (cd[i2])
      ++l[cd[i2] - 1];
  }
  var le = new u16(mb);
  for (i2 = 1; i2 < mb; ++i2) {
    le[i2] = le[i2 - 1] + l[i2 - 1] << 1;
  }
  var co;
  if (r) {
    co = new u16(1 << mb);
    var rvb = 15 - mb;
    for (i2 = 0; i2 < s; ++i2) {
      if (cd[i2]) {
        var sv = i2 << 4 | cd[i2];
        var r_1 = mb - cd[i2];
        var v = le[cd[i2] - 1]++ << r_1;
        for (var m = v | (1 << r_1) - 1; v <= m; ++v) {
          co[rev[v] >> rvb] = sv;
        }
      }
    }
  } else {
    co = new u16(s);
    for (i2 = 0; i2 < s; ++i2) {
      if (cd[i2]) {
        co[i2] = rev[le[cd[i2] - 1]++] >> 15 - cd[i2];
      }
    }
  }
  return co;
});
var flt = new u8(288);
for (i = 0; i < 144; ++i)
  flt[i] = 8;
var i;
for (i = 144; i < 256; ++i)
  flt[i] = 9;
var i;
for (i = 256; i < 280; ++i)
  flt[i] = 7;
var i;
for (i = 280; i < 288; ++i)
  flt[i] = 8;
var i;
var fdt = new u8(32);
for (i = 0; i < 32; ++i)
  fdt[i] = 5;
var i;
var flm = /* @__PURE__ */ hMap(flt, 9, 0);
var flrm = /* @__PURE__ */ hMap(flt, 9, 1);
var fdm = /* @__PURE__ */ hMap(fdt, 5, 0);
var fdrm = /* @__PURE__ */ hMap(fdt, 5, 1);
var max = function(a) {
  var m = a[0];
  for (var i2 = 1; i2 < a.length; ++i2) {
    if (a[i2] > m)
      m = a[i2];
  }
  return m;
};
var bits = function(d, p, m) {
  var o = p / 8 | 0;
  return (d[o] | d[o + 1] << 8) >> (p & 7) & m;
};
var bits16 = function(d, p) {
  var o = p / 8 | 0;
  return (d[o] | d[o + 1] << 8 | d[o + 2] << 16) >> (p & 7);
};
var shft = function(p) {
  return (p + 7) / 8 | 0;
};
var slc = function(v, s, e) {
  if (s == null || s < 0)
    s = 0;
  if (e == null || e > v.length)
    e = v.length;
  return new u8(v.subarray(s, e));
};
var ec = [
  "unexpected EOF",
  "invalid block type",
  "invalid length/literal",
  "invalid distance",
  "stream finished",
  "no stream handler",
  ,
  // determined by compression function
  "no callback",
  "invalid UTF-8 data",
  "invalid extra field",
  "date not in range 1980-2099",
  "filename too long",
  "stream finishing",
  "invalid zip data",
  // determined by unknown compression method
  "comment too long"
];
var err = function(ind, msg, nt) {
  var e = new Error(msg || ec[ind]);
  e.code = ind;
  if (Error.captureStackTrace)
    Error.captureStackTrace(e, err);
  if (!nt)
    throw e;
  return e;
};
var inflt = function(dat, st, buf, dict) {
  var sl = dat.length, dl = dict ? dict.length : 0, tbts = sl * 8;
  var noBuf = !buf, fst = st.i;
  var resize = noBuf || fst != 2;
  var final = st.f || 0, pos = st.p || 0, bt = st.b || 0, lm = st.l, dm = st.d, lbt = st.m, dbt = st.n;
  if (!sl || final && !lm)
    return noBuf ? new u8(0) : buf.subarray(0, st.b || 0);
  if (noBuf)
    buf = new u8(sl * 3);
  var cbuf = function(l2) {
    var bl = buf.length;
    if (l2 > bl) {
      var nbuf = new u8(Math.max(bl * 2, l2));
      nbuf.set(buf);
      buf = nbuf;
    }
  };
  do {
    if (!lm) {
      final = bits(dat, pos, 1);
      var type = bits(dat, pos + 1, 3);
      pos += 3;
      if (!type) {
        var s = shft(pos) + 4, l = dat[s - 4] | dat[s - 3] << 8, t = s + l;
        if (t > sl) {
          if (fst)
            err(0);
          break;
        }
        if (resize)
          cbuf(bt + l);
        buf.set(dat.subarray(s, Math.min(t, s + buf.length - bt)), bt);
        st.b = bt += l, st.p = pos = t * 8, st.f = final;
        continue;
      } else if (type == 1)
        lm = flrm, dm = fdrm, lbt = 9, dbt = 5;
      else if (type == 2) {
        var hLit = bits(dat, pos, 31) + 257, hcLen = bits(dat, pos + 10, 15) + 4;
        var tl = hLit + bits(dat, pos + 5, 31) + 1;
        pos += 14;
        var ldt = new u8(tl);
        var clt = new u8(19);
        for (var i2 = 0; i2 < hcLen; ++i2) {
          clt[clim[i2]] = bits(dat, pos + i2 * 3, 7);
        }
        pos += hcLen * 3;
        var clb = max(clt), clbmsk = (1 << clb) - 1;
        var clm = hMap(clt, clb, 1);
        for (var i2 = 0; i2 < tl; ) {
          var r = clm[bits(dat, pos, clbmsk)];
          pos += r & 15;
          var s = r >> 4;
          if (s < 16) {
            ldt[i2++] = s;
          } else {
            var c = 0, n = 0;
            if (s == 16)
              n = 3 + bits(dat, pos, 3), pos += 2, c = ldt[i2 - 1];
            else if (s == 17)
              n = 3 + bits(dat, pos, 7), pos += 3;
            else if (s == 18)
              n = 11 + bits(dat, pos, 127), pos += 7;
            while (n--)
              ldt[i2++] = c;
          }
        }
        var lt = ldt.subarray(0, hLit), dt = ldt.subarray(hLit);
        lbt = max(lt);
        dbt = max(dt);
        lm = hMap(lt, lbt, 1);
        dm = hMap(dt, dbt, 1);
      } else
        err(1);
      if (pos > tbts) {
        if (fst)
          err(0);
        break;
      }
    }
    if (resize)
      cbuf(bt + 131072);
    var lms = (1 << lbt) - 1, dms = (1 << dbt) - 1;
    var lpos = pos;
    for (; ; lpos = pos) {
      var c = lm[bits16(dat, pos) & lms], sym = c >> 4;
      pos += c & 15;
      if (pos > tbts) {
        if (fst)
          err(0);
        break;
      }
      if (!c)
        err(2);
      if (sym < 256)
        buf[bt++] = sym;
      else if (sym == 256) {
        lpos = pos, lm = null;
        break;
      } else {
        var add = sym - 254;
        if (sym > 264) {
          var i2 = sym - 257, b = fleb[i2];
          add = bits(dat, pos, (1 << b) - 1) + fl[i2];
          pos += b;
        }
        var d = dm[bits16(dat, pos) & dms], dsym = d >> 4;
        if (!d)
          err(3);
        pos += d & 15;
        var dt = fd[dsym];
        if (dsym > 3) {
          var b = fdeb[dsym];
          dt += bits16(dat, pos) & (1 << b) - 1, pos += b;
        }
        if (pos > tbts) {
          if (fst)
            err(0);
          break;
        }
        if (resize)
          cbuf(bt + 131072);
        var end = bt + add;
        if (bt < dt) {
          var shift = dl - dt, dend = Math.min(dt, end);
          if (shift + bt < 0)
            err(3);
          for (; bt < dend; ++bt)
            buf[bt] = dict[shift + bt];
        }
        for (; bt < end; ++bt)
          buf[bt] = buf[bt - dt];
      }
    }
    st.l = lm, st.p = lpos, st.b = bt, st.f = final;
    if (lm)
      final = 1, st.m = lbt, st.d = dm, st.n = dbt;
  } while (!final && (resize || bt < buf.length));
  return bt != buf.length && noBuf ? slc(buf, 0, bt) : buf.subarray(0, bt);
};
var wbits = function(d, p, v) {
  v <<= p & 7;
  var o = p / 8 | 0;
  d[o] |= v;
  d[o + 1] |= v >> 8;
};
var wbits16 = function(d, p, v) {
  v <<= p & 7;
  var o = p / 8 | 0;
  d[o] |= v;
  d[o + 1] |= v >> 8;
  d[o + 2] |= v >> 16;
};
var hTree = function(d, mb) {
  var t = [];
  for (var i2 = 0; i2 < d.length; ++i2) {
    if (d[i2])
      t.push({ s: i2, f: d[i2] });
  }
  var s = t.length;
  var t2 = t.slice();
  if (s <= 1) {
    var c = s && t[0].s;
    var v = new u8(c + 1);
    v[c] = 1;
    return { t: v, l: 1 };
  }
  t.sort(function(a, b) {
    return a.f - b.f;
  });
  t.push({ s: -1, f: 25001 });
  var l = t[0], r = t[1], i0 = 0, i1 = 1, i22 = 2;
  t[0] = { s: -1, f: l.f + r.f, l, r };
  while (i1 != s - 1) {
    l = t[t[i0].f < t[i22].f ? i0++ : i22++];
    r = t[i0 != i1 && t[i0].f < t[i22].f ? i0++ : i22++];
    t[i1++] = { s: -1, f: l.f + r.f, l, r };
  }
  var maxSym = t2[0].s;
  for (var i2 = 1; i2 < s; ++i2) {
    if (t2[i2].s > maxSym)
      maxSym = t2[i2].s;
  }
  var tr = new u16(maxSym + 1);
  var mbt = ln(t[i1 - 1], tr, 0);
  if (mbt > mb) {
    var i2 = 0, dt = 0;
    var lft = mbt - mb, cst = 1 << lft;
    t2.sort(function(a, b) {
      return tr[b.s] - tr[a.s] || a.f - b.f;
    });
    for (; i2 < s; ++i2) {
      var i2_1 = t2[i2].s;
      if (tr[i2_1] > mb) {
        dt += cst - (1 << mbt - tr[i2_1]);
        tr[i2_1] = mb;
      } else
        break;
    }
    dt >>= lft;
    while (dt > 0) {
      var i2_2 = t2[i2].s;
      if (tr[i2_2] < mb)
        dt -= 1 << mb - tr[i2_2]++ - 1;
      else
        ++i2;
    }
    for (; i2 >= 0 && dt; --i2) {
      var i2_3 = t2[i2].s;
      if (tr[i2_3] == mb) {
        --tr[i2_3];
        ++dt;
      }
    }
    mbt = mb;
  }
  return { t: new u8(tr), l: mbt };
};
var ln = function(n, l, d) {
  return n.s == -1 ? Math.max(ln(n.l, l, d + 1), ln(n.r, l, d + 1)) : l[n.s] = d;
};
var lc = function(c) {
  var s = c.length;
  while (s && !c[--s])
    ;
  var cl = new u16(++s);
  var cli = 0, cln = c[0], cls = 1;
  var w = function(v) {
    cl[cli++] = v;
  };
  for (var i2 = 1; i2 <= s; ++i2) {
    if (c[i2] == cln && i2 != s)
      ++cls;
    else {
      if (!cln && cls > 2) {
        for (; cls > 138; cls -= 138)
          w(32754);
        if (cls > 2) {
          w(cls > 10 ? cls - 11 << 5 | 28690 : cls - 3 << 5 | 12305);
          cls = 0;
        }
      } else if (cls > 3) {
        w(cln), --cls;
        for (; cls > 6; cls -= 6)
          w(8304);
        if (cls > 2)
          w(cls - 3 << 5 | 8208), cls = 0;
      }
      while (cls--)
        w(cln);
      cls = 1;
      cln = c[i2];
    }
  }
  return { c: cl.subarray(0, cli), n: s };
};
var clen = function(cf, cl) {
  var l = 0;
  for (var i2 = 0; i2 < cl.length; ++i2)
    l += cf[i2] * cl[i2];
  return l;
};
var wfblk = function(out, pos, dat) {
  var s = dat.length;
  var o = shft(pos + 2);
  out[o] = s;
  out[o + 1] = s >> 8;
  out[o + 2] = out[o] ^ 255;
  out[o + 3] = out[o + 1] ^ 255;
  for (var i2 = 0; i2 < s; ++i2)
    out[o + i2 + 4] = dat[i2];
  return (o + 4 + s) * 8;
};
var wblk = function(dat, out, final, syms, lf, df, eb, li, bs, bl, p) {
  wbits(out, p++, final);
  ++lf[256];
  var _a2 = hTree(lf, 15), dlt = _a2.t, mlb = _a2.l;
  var _b2 = hTree(df, 15), ddt = _b2.t, mdb = _b2.l;
  var _c = lc(dlt), lclt = _c.c, nlc = _c.n;
  var _d = lc(ddt), lcdt = _d.c, ndc = _d.n;
  var lcfreq = new u16(19);
  for (var i2 = 0; i2 < lclt.length; ++i2)
    ++lcfreq[lclt[i2] & 31];
  for (var i2 = 0; i2 < lcdt.length; ++i2)
    ++lcfreq[lcdt[i2] & 31];
  var _e = hTree(lcfreq, 7), lct = _e.t, mlcb = _e.l;
  var nlcc = 19;
  for (; nlcc > 4 && !lct[clim[nlcc - 1]]; --nlcc)
    ;
  var flen = bl + 5 << 3;
  var ftlen = clen(lf, flt) + clen(df, fdt) + eb;
  var dtlen = clen(lf, dlt) + clen(df, ddt) + eb + 14 + 3 * nlcc + clen(lcfreq, lct) + 2 * lcfreq[16] + 3 * lcfreq[17] + 7 * lcfreq[18];
  if (bs >= 0 && flen <= ftlen && flen <= dtlen)
    return wfblk(out, p, dat.subarray(bs, bs + bl));
  var lm, ll, dm, dl;
  wbits(out, p, 1 + (dtlen < ftlen)), p += 2;
  if (dtlen < ftlen) {
    lm = hMap(dlt, mlb, 0), ll = dlt, dm = hMap(ddt, mdb, 0), dl = ddt;
    var llm = hMap(lct, mlcb, 0);
    wbits(out, p, nlc - 257);
    wbits(out, p + 5, ndc - 1);
    wbits(out, p + 10, nlcc - 4);
    p += 14;
    for (var i2 = 0; i2 < nlcc; ++i2)
      wbits(out, p + 3 * i2, lct[clim[i2]]);
    p += 3 * nlcc;
    var lcts = [lclt, lcdt];
    for (var it = 0; it < 2; ++it) {
      var clct = lcts[it];
      for (var i2 = 0; i2 < clct.length; ++i2) {
        var len = clct[i2] & 31;
        wbits(out, p, llm[len]), p += lct[len];
        if (len > 15)
          wbits(out, p, clct[i2] >> 5 & 127), p += clct[i2] >> 12;
      }
    }
  } else {
    lm = flm, ll = flt, dm = fdm, dl = fdt;
  }
  for (var i2 = 0; i2 < li; ++i2) {
    var sym = syms[i2];
    if (sym > 255) {
      var len = sym >> 18 & 31;
      wbits16(out, p, lm[len + 257]), p += ll[len + 257];
      if (len > 7)
        wbits(out, p, sym >> 23 & 31), p += fleb[len];
      var dst = sym & 31;
      wbits16(out, p, dm[dst]), p += dl[dst];
      if (dst > 3)
        wbits16(out, p, sym >> 5 & 8191), p += fdeb[dst];
    } else {
      wbits16(out, p, lm[sym]), p += ll[sym];
    }
  }
  wbits16(out, p, lm[256]);
  return p + ll[256];
};
var deo = /* @__PURE__ */ new i32([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]);
var et = /* @__PURE__ */ new u8(0);
var dflt = function(dat, lvl, plvl, pre, post, st) {
  var s = st.z == null ? dat.length : st.z;
  var o = new u8(pre + s + 5 * (1 + Math.ceil(s / 7e3)) + post);
  var w = o.subarray(pre, o.length - post);
  var lst = st.l;
  var pos = (st.r || 0) & 7, wi = st.w || 0;
  if (lvl) {
    if (pos)
      w[0] = st.r >> 3;
    var opt = deo[lvl - 1];
    var n = opt >> 13, c = opt & 8191;
    var msk_1 = (1 << plvl) - 1;
    var prev = st.p || new u16(32768), head = st.h || new u16(msk_1 + 1);
    var bs1_1 = Math.ceil(plvl / 3), bs2_1 = 2 * bs1_1;
    var hsh = function(i3) {
      return (dat[i3] ^ dat[i3 + 1] << bs1_1 ^ dat[i3 + 2] << bs2_1) & msk_1;
    };
    var syms = new i32(25e3);
    var lf = new u16(288), df = new u16(32);
    var lc_1 = 0, eb = 0, i2 = st.i || 0, li = 0, bs = wi;
    for (; i2 + 2 < s; ++i2) {
      var hv = hsh(i2);
      var imod = i2 & 32767, pimod = head[hv];
      prev[imod] = pimod;
      head[hv] = imod;
      if (wi <= i2) {
        var rem = s - i2;
        if ((lc_1 > 7e3 || li > 24576) && (rem > 423 || !lst)) {
          pos = wblk(dat, w, 0, syms, lf, df, eb, li, bs, i2 - bs, pos);
          li = lc_1 = eb = 0, bs = i2;
          for (var j = 0; j < 286; ++j)
            lf[j] = 0;
          for (var j = 0; j < 30; ++j)
            df[j] = 0;
        }
        var l = 2, d = 0, ch_1 = c, dif = imod - pimod & 32767;
        if (rem > 2 && hv == hsh(i2 - dif)) {
          var maxn = Math.min(n, rem) - 1;
          var maxd = Math.min(32767, i2);
          var ml = Math.min(258, rem);
          while (dif <= maxd && --ch_1 && imod != pimod) {
            if (dat[i2 + l] == dat[i2 + l - dif]) {
              var nl = 0;
              for (; nl < ml && dat[i2 + nl] == dat[i2 + nl - dif]; ++nl)
                ;
              if (nl > l) {
                l = nl, d = dif;
                if (nl > maxn)
                  break;
                var mmd = Math.min(dif, nl - 2);
                var md = 0;
                for (var j = 0; j < mmd; ++j) {
                  var ti = i2 - dif + j & 32767;
                  var pti = prev[ti];
                  var cd = ti - pti & 32767;
                  if (cd > md)
                    md = cd, pimod = ti;
                }
              }
            }
            imod = pimod, pimod = prev[imod];
            dif += imod - pimod & 32767;
          }
        }
        if (d) {
          syms[li++] = 268435456 | revfl[l] << 18 | revfd[d];
          var lin = revfl[l] & 31, din = revfd[d] & 31;
          eb += fleb[lin] + fdeb[din];
          ++lf[257 + lin];
          ++df[din];
          wi = i2 + l;
          ++lc_1;
        } else {
          syms[li++] = dat[i2];
          ++lf[dat[i2]];
        }
      }
    }
    for (i2 = Math.max(i2, wi); i2 < s; ++i2) {
      syms[li++] = dat[i2];
      ++lf[dat[i2]];
    }
    pos = wblk(dat, w, lst, syms, lf, df, eb, li, bs, i2 - bs, pos);
    if (!lst) {
      st.r = pos & 7 | w[pos / 8 | 0] << 3;
      pos -= 7;
      st.h = head, st.p = prev, st.i = i2;
    }
  } else {
    var z = Math.max(s, wi + lst);
    for (var i2 = wi; i2 < z; i2 += 65535) {
      var e = i2 + 65535;
      if (e >= s) {
        w[pos / 8 | 0] = lst;
        e = s;
      }
      pos = wfblk(w, pos + 1, dat.subarray(i2, e));
    }
    st.i = s;
  }
  return slc(o, 0, pre + shft(pos) + post);
};
var crct = /* @__PURE__ */ (function() {
  var t = new Int32Array(256);
  for (var i2 = 0; i2 < 256; ++i2) {
    var c = i2, k = 9;
    while (--k)
      c = (c & 1 && -306674912) ^ c >>> 1;
    t[i2] = c;
  }
  return t;
})();
var crc = function() {
  var c = -1;
  return {
    p: function(d) {
      var cr = c;
      for (var i2 = 0; i2 < d.length; ++i2)
        cr = crct[cr & 255 ^ d[i2]] ^ cr >>> 8;
      c = cr;
    },
    d: function() {
      return ~c;
    }
  };
};
var dopt = function(dat, opt, pre, post, st) {
  if (!st) {
    st = { l: 1 };
    if (opt.dictionary) {
      var dict = opt.dictionary.subarray(-32768);
      var newDat = new u8(dict.length + dat.length);
      newDat.set(dict);
      newDat.set(dat, dict.length);
      dat = newDat;
      st.w = dict.length;
    }
  }
  return dflt(dat, opt.level == null ? 6 : opt.level, opt.mem == null ? st.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(dat.length))) * 1.5) : 20 : 12 + opt.mem, pre, post, st);
};
var mrg = function(a, b) {
  var o = {};
  for (var k in a)
    o[k] = a[k];
  for (var k in b)
    o[k] = b[k];
  return o;
};
var b2 = function(d, b) {
  return d[b] | d[b + 1] << 8;
};
var b4 = function(d, b) {
  return (d[b] | d[b + 1] << 8 | d[b + 2] << 16 | d[b + 3] << 24) >>> 0;
};
var b8 = function(d, b) {
  return b4(d, b) + b4(d, b + 4) * 4294967296;
};
var wbytes = function(d, b, v) {
  for (; v; ++b)
    d[b] = v, v >>>= 8;
};
var wbytes8 = function(d, b, v) {
  for (; v; ++b)
    v -= d[b] = v % 256, v /= 256;
};
function deflateSync(data, opts) {
  return dopt(data, opts || {}, 0, 0);
}
function inflateSync(data, opts) {
  return inflt(data, { i: 2 }, opts && opts.out, opts && opts.dictionary);
}
var fltn = function(d, p, t, o) {
  for (var k in d) {
    var val2 = d[k], n = p + k, op = o;
    if (Array.isArray(val2))
      op = mrg(o, val2[1]), val2 = val2[0];
    if (ArrayBuffer.isView(val2))
      t[n] = [val2, op];
    else {
      t[n += "/"] = [new u8(0), op];
      fltn(val2, n, t, o);
    }
  }
};
var te = typeof TextEncoder != "undefined" && /* @__PURE__ */ new TextEncoder();
var td = typeof TextDecoder != "undefined" && /* @__PURE__ */ new TextDecoder();
var tds = 0;
try {
  td.decode(et, { stream: true });
  tds = 1;
} catch (e) {
}
var dutf8 = function(d) {
  for (var r = "", i2 = 0; ; ) {
    var c = d[i2++];
    var eb = (c > 127) + (c > 223) + (c > 239);
    if (i2 + eb > d.length)
      return { s: r, r: slc(d, i2 - 1) };
    if (!eb)
      r += String.fromCharCode(c);
    else if (eb == 3) {
      c = ((c & 15) << 18 | (d[i2++] & 63) << 12 | (d[i2++] & 63) << 6 | d[i2++] & 63) - 65536, r += String.fromCharCode(55296 | c >> 10, 56320 | c & 1023);
    } else if (eb & 1)
      r += String.fromCharCode((c & 31) << 6 | d[i2++] & 63);
    else
      r += String.fromCharCode((c & 15) << 12 | (d[i2++] & 63) << 6 | d[i2++] & 63);
  }
};
function strToU8(str, latin1) {
  if (latin1) {
    var ar_1 = new u8(str.length);
    for (var i2 = 0; i2 < str.length; ++i2)
      ar_1[i2] = str.charCodeAt(i2);
    return ar_1;
  }
  if (te)
    return te.encode(str);
  var l = str.length;
  var ar = new u8(str.length + (str.length >> 1));
  var ai = 0;
  var w = function(v) {
    ar[ai++] = v;
  };
  for (var i2 = 0; i2 < l; ++i2) {
    if (ai + 5 > ar.length) {
      var n = new u8(ai + 8 + (l - i2 << 1));
      n.set(ar);
      ar = n;
    }
    var c = str.charCodeAt(i2);
    if (c < 128 || latin1)
      w(c);
    else if (c < 2048)
      w(192 | c >> 6), w(128 | c & 63);
    else if (c > 55295 && c < 57344)
      c = 65536 + ((c & 1023) << 10) | str.charCodeAt(++i2) & 1023, w(240 | c >> 18), w(128 | c >> 12 & 63), w(128 | c >> 6 & 63), w(128 | c & 63);
    else
      w(224 | c >> 12), w(128 | c >> 6 & 63), w(128 | c & 63);
  }
  return slc(ar, 0, ai);
}
function strFromU8(dat, latin1) {
  if (latin1) {
    var r = "";
    for (var i2 = 0; i2 < dat.length; i2 += 16384)
      r += String.fromCharCode.apply(null, dat.subarray(i2, i2 + 16384));
    return r;
  } else if (td) {
    return td.decode(dat);
  } else {
    var _a2 = dutf8(dat), s = _a2.s, r = _a2.r;
    if (r.length)
      err(8);
    return s;
  }
}
var slzh = function(d, b) {
  return b + 30 + b2(d, b + 26) + b2(d, b + 28);
};
var dzs = function(d, u, c) {
  return u ? strFromU8(d) : c ? c(d) : strFromU8(d, true);
};
var rzd = function(e) {
  return new Date((e >> 25) + 1980, (e >> 21 & 15) - 1, e >> 16 & 31, e >> 11 & 31, e >> 5 & 63, (e & 31) << 1);
};
var zh = function(d, b, c) {
  var fnl = b2(d, b + 28), efl = b2(d, b + 30), fn = dzs(d.subarray(b + 46, b + 46 + fnl), b2(d, b + 8) & 2048, c), es = b + 46 + fnl;
  var _a2 = z64hs(d, es, efl, b4(d, b + 20), b4(d, b + 24), b4(d, b + 42)), sc = _a2[0], su = _a2[1], off = _a2[2];
  return [b2(d, b + 10), rzd(b4(d, b + 12)), sc, su, fn, es + efl + b2(d, b + 32), b4(d, b + 38), off];
};
var z64hs = function(d, b, l, sc, su, off) {
  var nsc = sc == 4294967295, nsu = su == 4294967295, noff = off == 4294967295, e = b + l;
  var nf = nsc + nsu + noff;
  if (nf) {
    for (; b + 4 < e; b += 4 + b2(d, b + 2)) {
      if (b2(d, b) == 1) {
        return [
          nsc ? b8(d, b + 4 + 8 * nsu) : sc,
          nsu ? b8(d, b + 4) : su,
          noff ? b8(d, b + 4 + 8 * (nsu + nsc)) : off,
          1
        ];
      }
    }
  }
  return [sc, su, off, 0];
};
var exfl = function(ex) {
  var le = 0;
  if (ex) {
    for (var k in ex) {
      var l = ex[k].length;
      le += l + 4;
    }
  }
  if (le > 65535)
    err(9);
  return le;
};
var z64es = function(su, sc, lh) {
  return Math.max(su, sc, lh) > 4294967295 ? lh < 0 ? 20 : 28 : 0;
};
var wzh = function(d, b, f, fn, u, c, ce, co) {
  var fl2 = fn.length, col = co && co.length;
  var ex = f.extra, su = f.size;
  if (ex && ex[1])
    err(9);
  wbytes(d, b, ce >= 0 ? 33639248 : 67324752), b += 4;
  if (ce >= 0)
    d[b++] = 20, d[b++] = f.os;
  d[b] = 20, b += 2;
  d[b++] = f.flag << 1 | (c < 0 && 8), d[b++] = u && 8;
  d[b++] = f.compression, d[b++] = f.compression >> 8;
  var dt = new Date(f.mtime == null ? Date.now() : f.mtime), y = dt.getFullYear() - 1980;
  if (y < 0 || y > 119)
    err(10);
  wbytes(d, b, y << 25 | dt.getMonth() + 1 << 21 | dt.getDate() << 16 | dt.getHours() << 11 | dt.getMinutes() << 5 | dt.getSeconds() >> 1), b += 4;
  if (c >= 0) {
    var z64s = z64es(su, c, ce);
    if (z64s) {
      var z64e = new u8(z64s - 4);
      ex = mrg(ex || {}, { 1: z64e });
      wbytes8(z64e, 0, su);
      wbytes8(z64e, 8, c);
      if (ce >= 0) {
        wbytes8(z64e, 16, ce);
        ce = 4294967295;
      }
      su = c = 4294967295;
    }
    wbytes(d, b, f.crc);
    wbytes(d, b + 4, c);
    wbytes(d, b + 8, su);
  }
  wbytes(d, b + 12, fl2);
  wbytes(d, b + 14, exfl(ex)), b += 16;
  if (ce >= 0) {
    wbytes(d, b, col);
    wbytes(d, b + 6, f.attrs);
    wbytes(d, b + 10, ce), b += 14;
  }
  d.set(fn, b);
  b += fl2;
  for (var k in ex) {
    var exf = ex[k], l = exf.length;
    wbytes(d, b, +k);
    wbytes(d, b + 2, l);
    d.set(exf, b + 4), b += 4 + l;
  }
  if (col)
    d.set(co, b), b += col;
  return b;
};
var zfl = function(c, e) {
  return c > 65535 || e > 4294967295 ? 98 : 22;
};
var wzf = function(o, b, p, c, d, e) {
  if (c > 65535 || e > 4294967295) {
    wbytes(o, b, 101075792);
    o[b + 4] = 44;
    o[b + 12] = o[b + 14] = 45;
    wbytes8(o, b + 24, c);
    wbytes8(o, b + 32, c);
    wbytes8(o, b + 40, d);
    wbytes8(o, b + 48, e);
    wbytes(o, b + 56, 117853008);
    wbytes8(o, b + 64, b + p);
    o[b + 72] = 1;
    c = 65535, d = e = 4294967295, b += 76;
  }
  wbytes(o, b, 101010256);
  wbytes(o, b + 8, c);
  wbytes(o, b + 10, c);
  wbytes(o, b + 12, d);
  wbytes(o, b + 16, e);
};
function zipSync(data, opts) {
  if (!opts)
    opts = {};
  var r = /* @__PURE__ */ Object.create(null);
  var files = [];
  fltn(data, "", r, opts);
  var o = 0;
  var tot = 0;
  for (var fn in r) {
    var _a2 = r[fn], file = _a2[0], p = _a2[1];
    var compression = p.level == 0 ? 0 : 8;
    var f = strToU8(fn), s = f.length;
    var com = p.comment, m = com && strToU8(com), ms = m ? m.length : 0;
    var exl = exfl(p.extra);
    if (s > 65535)
      err(11);
    if (ms > 65535)
      err(15);
    var d = compression ? deflateSync(file, p) : file, l = d.length;
    var c = crc();
    c.p(file);
    files.push(mrg(p, {
      size: file.length,
      crc: c.d(),
      c: d,
      f,
      m,
      u: s != fn.length || m && com.length != ms,
      o,
      compression
    }));
    var linc = 30 + s + exl + z64es(file.length, l, -1) + l;
    tot += linc + 46 + s + exl + z64es(file.length, l, o) + ms;
    o += linc;
  }
  var out = new u8(tot + zfl(files.length, o)), oe = o, cdl = tot - o;
  for (var i2 = 0; i2 < files.length; ++i2) {
    var f = files[i2];
    out.set(f.c, wzh(out, f.o, f, f.f, f.u, f.c.length, -1));
    o = wzh(out, o, f, f.f, f.u, f.c.length, f.o, f.m);
  }
  wzf(out, o, 0, files.length, cdl, oe);
  return out;
}
function unzipSync(data, opts) {
  var files = /* @__PURE__ */ Object.create(null);
  var l = data.length;
  var e = l - 22;
  for (; b4(data, e) != 101010256; --e) {
    if (e < 0 || l - e > 65558)
      err(13);
  }
  ;
  var c = b2(data, e + 8);
  var o = b4(data, e + 16);
  if (b4(data, e - 20) == 117853008) {
    var ze = b8(data, e - 12);
    if (b4(data, ze) == 101075792) {
      c = b4(data, ze + 32);
      o = b8(data, ze + 48);
    }
  }
  if (!c)
    return files;
  var fltr = opts && opts.filter;
  var fnd = opts && opts.filenameDecoder;
  for (var i2 = 0; i2 < c; ++i2) {
    var _a2 = zh(data, o, fnd), c_1 = _a2[0], mtm = _a2[1], sc = _a2[2], su = _a2[3], fn = _a2[4], no = _a2[5], ea = _a2[6], off = _a2[7], b = slzh(data, off);
    o = no;
    if (o > l || b + sc > l || c_1 == 8 && su > sc * 1032)
      err(13);
    if (!fltr || fltr({
      name: fn,
      compression: c_1,
      mtime: mtm,
      attrs: ea,
      size: sc,
      originalSize: su
    })) {
      if (!c_1)
        files[fn] = slc(data, b, b + sc);
      else if (c_1 == 8)
        files[fn] = inflateSync(data.subarray(b, b + sc), { out: new u8(su) });
      else
        err(14, "unknown compression type " + c_1);
    }
  }
  return files;
}

// node_modules/@adeu/core/dist/index.js
var import_diff_match_patch = __toESM(require_diff_match_patch(), 1);
var import_diff_match_patch2 = __toESM(require_diff_match_patch(), 1);
var import_diff_match_patch3 = __toESM(require_diff_match_patch(), 1);
var ELEMENT_NODE = 1;
var TEXT_NODE = 3;
var CDATA_NODE = 4;
var COMMENT_NODE = 8;
var DOCUMENT_NODE = 9;
var FastNode = class {
  nodeType = 0;
  parentNode = null;
  ownerDocument = null;
  get firstChild() {
    return null;
  }
  get lastChild() {
    return null;
  }
  get nextSibling() {
    const p = this.parentNode;
    if (!p) return null;
    const sib = p.childNodes;
    const i2 = sib.indexOf(this);
    return i2 >= 0 && i2 + 1 < sib.length ? sib[i2 + 1] : null;
  }
  get previousSibling() {
    const p = this.parentNode;
    if (!p) return null;
    const sib = p.childNodes;
    const i2 = sib.indexOf(this);
    return i2 > 0 ? sib[i2 - 1] : null;
  }
};
var FastText = class _FastText extends FastNode {
  constructor(data) {
    super();
    this.data = data;
  }
  data;
  nodeType = TEXT_NODE;
  get nodeName() {
    return "#text";
  }
  get nodeValue() {
    return this.data;
  }
  set nodeValue(v) {
    this.data = v;
  }
  get textContent() {
    return this.data;
  }
  set textContent(v) {
    this.data = v;
    this.ownerDocument && this.ownerDocument._inc++;
  }
  cloneNode(_deep) {
    const t = new _FastText(this.data);
    t.ownerDocument = this.ownerDocument;
    return t;
  }
  toString() {
    return serializeFastXml(this);
  }
};
var FastComment = class _FastComment extends FastText {
  nodeType = COMMENT_NODE;
  cloneNode(_deep) {
    const c = new _FastComment(this.data);
    c.ownerDocument = this.ownerDocument;
    return c;
  }
};
var FastCData = class _FastCData extends FastText {
  nodeType = CDATA_NODE;
  cloneNode(_deep) {
    const c = new _FastCData(this.data);
    c.ownerDocument = this.ownerDocument;
    return c;
  }
};
var FastParent = class extends FastNode {
  childNodes = [];
  get firstChild() {
    return this.childNodes.length ? this.childNodes[0] : null;
  }
  get lastChild() {
    return this.childNodes.length ? this.childNodes[this.childNodes.length - 1] : null;
  }
  hasChildNodes() {
    return this.childNodes.length > 0;
  }
  bump() {
    const d = this.nodeType === DOCUMENT_NODE ? this : this.ownerDocument;
    if (d) d._inc++;
  }
  appendChild(child) {
    if (child.parentNode) {
      child.parentNode.removeChild(child);
    }
    this.childNodes.push(child);
    child.parentNode = this;
    this.bump();
    return child;
  }
  insertBefore(child, ref) {
    if (!ref) return this.appendChild(child);
    const i2 = this.childNodes.indexOf(ref);
    if (i2 < 0) throw new Error("insertBefore: reference node not a child");
    if (child.parentNode) {
      child.parentNode.removeChild(child);
    }
    const j = this.childNodes.indexOf(ref);
    this.childNodes.splice(j, 0, child);
    child.parentNode = this;
    this.bump();
    return child;
  }
  removeChild(child) {
    const i2 = this.childNodes.indexOf(child);
    if (i2 < 0) throw new Error("removeChild: node is not a child");
    this.childNodes.splice(i2, 1);
    child.parentNode = null;
    this.bump();
    return child;
  }
  replaceChild(newChild, oldChild) {
    const i2 = this.childNodes.indexOf(oldChild);
    if (i2 < 0) throw new Error("replaceChild: node is not a child");
    if (newChild.parentNode) {
      newChild.parentNode.removeChild(newChild);
    }
    const j = this.childNodes.indexOf(oldChild);
    this.childNodes[j] = newChild;
    newChild.parentNode = this;
    oldChild.parentNode = null;
    this.bump();
    return oldChild;
  }
  /** Snapshot (non-live) preorder descendant scan; "*" matches all. Every
   * core call site materializes the list immediately, so live semantics
   * are unnecessary. */
  getElementsByTagName(tagName) {
    const out = [];
    const wild = tagName === "*";
    const stack = [];
    for (let i2 = this.childNodes.length - 1; i2 >= 0; i2--) {
      stack.push(this.childNodes[i2]);
    }
    while (stack.length) {
      const n = stack.pop();
      if (n.nodeType === ELEMENT_NODE) {
        const el = n;
        if (wild || el.tagName === tagName) out.push(el);
        for (let i2 = el.childNodes.length - 1; i2 >= 0; i2--) {
          stack.push(el.childNodes[i2]);
        }
      }
    }
    return out;
  }
};
var FastElement = class _FastElement extends FastParent {
  constructor(tagName) {
    super();
    this.tagName = tagName;
  }
  tagName;
  nodeType = ELEMENT_NODE;
  /** [name, value] pairs in document order — WordprocessingML elements
   * carry a handful of attributes, linear scans beat map overhead. */
  attrs = [];
  get nodeName() {
    return this.tagName;
  }
  get localName() {
    const i2 = this.tagName.indexOf(":");
    return i2 < 0 ? this.tagName : this.tagName.slice(i2 + 1);
  }
  get prefix() {
    const i2 = this.tagName.indexOf(":");
    return i2 < 0 ? null : this.tagName.slice(0, i2);
  }
  get nodeValue() {
    return null;
  }
  /** NamedNodeMap-shaped view for consumers like the xpath test helper:
   * indexed access + length + item(), each attr an Attr-shaped object. */
  get attributes() {
    const list = this.attrs.map(([name, value]) => ({
      nodeType: 2,
      name,
      value,
      nodeName: name,
      nodeValue: value,
      localName: name.indexOf(":") < 0 ? name : name.slice(name.indexOf(":") + 1),
      prefix: name.indexOf(":") < 0 ? null : name.slice(0, name.indexOf(":")),
      ownerElement: this
    }));
    list.item = (i2) => list[i2] ?? null;
    return list;
  }
  /** xmldom nodes stringify to their XML — tests and callers rely on it. */
  toString() {
    return serializeFastXml(this);
  }
  getAttribute(name) {
    const a = this.attrs;
    for (let i2 = 0; i2 < a.length; i2++) {
      if (a[i2][0] === name) return a[i2][1];
    }
    return null;
  }
  hasAttribute(name) {
    return this.getAttribute(name) !== null;
  }
  setAttribute(name, value) {
    const a = this.attrs;
    for (let i2 = 0; i2 < a.length; i2++) {
      if (a[i2][0] === name) {
        a[i2][1] = String(value);
        this.ownerDocument && this.ownerDocument._inc++;
        return;
      }
    }
    a.push([name, String(value)]);
    this.ownerDocument && this.ownerDocument._inc++;
  }
  removeAttribute(name) {
    const a = this.attrs;
    for (let i2 = 0; i2 < a.length; i2++) {
      if (a[i2][0] === name) {
        a.splice(i2, 1);
        this.ownerDocument && this.ownerDocument._inc++;
        return;
      }
    }
  }
  get textContent() {
    let out = "";
    const stack = [];
    for (let i2 = this.childNodes.length - 1; i2 >= 0; i2--) {
      stack.push(this.childNodes[i2]);
    }
    while (stack.length) {
      const n = stack.pop();
      if (n.nodeType === TEXT_NODE || n.nodeType === CDATA_NODE) {
        out += n.data;
      } else if (n.nodeType === ELEMENT_NODE) {
        const el = n;
        for (let i2 = el.childNodes.length - 1; i2 >= 0; i2--) {
          stack.push(el.childNodes[i2]);
        }
      }
    }
    return out;
  }
  set textContent(v) {
    for (const c of this.childNodes) c.parentNode = null;
    this.childNodes.length = 0;
    if (v !== "" && v !== null && v !== void 0) {
      const t = new FastText(String(v));
      t.ownerDocument = this.ownerDocument;
      t.parentNode = this;
      this.childNodes.push(t);
    }
    this.ownerDocument && this.ownerDocument._inc++;
  }
  cloneNode(deep = false) {
    const el = new _FastElement(this.tagName);
    el.ownerDocument = this.ownerDocument;
    if (this.attrs.length) {
      el.attrs = this.attrs.map(([n, v]) => [n, v]);
    }
    if (deep) {
      for (const c of this.childNodes) {
        const cc = c.cloneNode(true);
        cc.parentNode = el;
        el.childNodes.push(cc);
      }
    }
    return el;
  }
};
var FastDocument = class extends FastParent {
  nodeType = DOCUMENT_NODE;
  /** Mutation counter — the freshness contract consumed by
   * cell-anchor caching and the engine's lazy snapshot. */
  _inc = 1;
  documentElement = null;
  get nodeName() {
    return "#document";
  }
  createElement(tagName) {
    const el = new FastElement(tagName);
    el.ownerDocument = this;
    return el;
  }
  /** Prefix-literal model: the namespace URI is not consulted anywhere in
   * this engine — the qualified name (already carrying its prefix, or
   * inheriting the container's default namespace on serialize) is the
   * identity. Mirrors how the OPC rels/comments parts are built. */
  createElementNS(_ns, qualifiedName) {
    return this.createElement(qualifiedName);
  }
  createTextNode(data) {
    const t = new FastText(String(data));
    t.ownerDocument = this;
    return t;
  }
  createComment(data) {
    const c = new FastComment(String(data));
    c.ownerDocument = this;
    return c;
  }
  toString() {
    return serializeFastXml(this);
  }
  appendChild(child) {
    const r = super.appendChild(child);
    if (child.nodeType === ELEMENT_NODE) {
      this.documentElement = child;
    }
    return r;
  }
  replaceChild(newChild, oldChild) {
    const r = super.replaceChild(newChild, oldChild);
    if (oldChild === this.documentElement && newChild.nodeType === ELEMENT_NODE) {
      this.documentElement = newChild;
    }
    return r;
  }
};
var ENTITY_RE = /&(?:amp|lt|gt|quot|apos|#x?[0-9a-fA-F]+);/g;
function decodeEntities(s) {
  if (s.indexOf("&") < 0) return s;
  return s.replace(ENTITY_RE, (m) => {
    switch (m) {
      case "&amp;":
        return "&";
      case "&lt;":
        return "<";
      case "&gt;":
        return ">";
      case "&quot;":
        return '"';
      case "&apos;":
        return "'";
      default: {
        const body = m.slice(2, -1);
        const code = body[0] === "x" || body[0] === "X" ? parseInt(body.slice(1), 16) : parseInt(body, 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : m;
      }
    }
  });
}
function normalizeLineEnds(s) {
  if (s.indexOf("\r") < 0) return s;
  return s.replace(/\r\n?/g, "\n");
}
function normalizeAttrValue(raw) {
  const lineEnds = normalizeLineEnds(raw);
  const flattened = /[\n\t]/.test(lineEnds) ? lineEnds.replace(/[\n\t]/g, " ") : lineEnds;
  return decodeEntities(flattened);
}
var WS = /* @__PURE__ */ new Set([32, 9, 10, 13]);
function parseFastXml(s) {
  if (s.charCodeAt(0) === 65279) s = s.slice(1);
  const doc = new FastDocument();
  let cur = doc;
  let i2 = 0;
  const n = s.length;
  let sawRoot = false;
  while (i2 < n) {
    const lt = s.indexOf("<", i2);
    if (lt < 0) {
      if (cur !== doc) throw new Error("Unexpected end of XML");
      if (/\S/.test(s.slice(i2))) throw new Error("Content after document root");
      break;
    }
    if (lt > i2 && cur !== doc) {
      const raw = s.slice(i2, lt);
      const t = new FastText(decodeEntities(normalizeLineEnds(raw)));
      t.ownerDocument = doc;
      t.parentNode = cur;
      cur.childNodes.push(t);
    } else if (lt > i2 && /\S/.test(s.slice(i2, lt))) {
      throw new Error("Text content outside document root");
    }
    i2 = lt + 1;
    const c = s.charCodeAt(i2);
    if (c === 47) {
      const gt = s.indexOf(">", i2);
      if (gt < 0) throw new Error("Unterminated close tag");
      const name = s.slice(i2 + 1, gt).trim();
      if (cur.nodeType !== ELEMENT_NODE || cur.tagName !== name) {
        throw new Error(`Mismatched close tag </${name}>`);
      }
      cur = cur.parentNode ?? doc;
      i2 = gt + 1;
      continue;
    }
    if (c === 63) {
      const end = s.indexOf("?>", i2);
      if (end < 0) throw new Error("Unterminated processing instruction");
      i2 = end + 2;
      continue;
    }
    if (c === 33) {
      if (s.startsWith("!--", i2)) {
        const end2 = s.indexOf("-->", i2 + 3);
        if (end2 < 0) throw new Error("Unterminated comment");
        const cm = new FastComment(s.slice(i2 + 3, end2));
        cm.ownerDocument = doc;
        if (cur !== doc) {
          cm.parentNode = cur;
          cur.childNodes.push(cm);
        }
        i2 = end2 + 3;
        continue;
      }
      if (s.startsWith("![CDATA[", i2)) {
        const end2 = s.indexOf("]]>", i2 + 8);
        if (end2 < 0) throw new Error("Unterminated CDATA section");
        if (cur !== doc) {
          const cd = new FastCData(normalizeLineEnds(s.slice(i2 + 8, end2)));
          cd.ownerDocument = doc;
          cd.parentNode = cur;
          cur.childNodes.push(cd);
        }
        i2 = end2 + 3;
        continue;
      }
      const end = s.indexOf(">", i2);
      if (end < 0) throw new Error("Unterminated declaration");
      i2 = end + 1;
      continue;
    }
    let j = i2;
    while (j < n) {
      const cc = s.charCodeAt(j);
      if (WS.has(cc) || cc === 62 || cc === 47) break;
      j++;
    }
    if (j === i2) throw new Error(`Invalid tag at offset ${lt}`);
    const el = new FastElement(s.slice(i2, j));
    el.ownerDocument = doc;
    if (cur === doc) {
      if (sawRoot) throw new Error("Multiple document roots");
      sawRoot = true;
      doc.childNodes.push(el);
      el.parentNode = doc;
      doc.documentElement = el;
    } else {
      el.parentNode = cur;
      cur.childNodes.push(el);
    }
    i2 = j;
    let selfClosed = false;
    while (i2 < n) {
      const cc = s.charCodeAt(i2);
      if (cc === 62) {
        i2++;
        break;
      }
      if (cc === 47) {
        if (s.charCodeAt(i2 + 1) !== 62) throw new Error("Malformed self-close");
        selfClosed = true;
        i2 += 2;
        break;
      }
      if (WS.has(cc)) {
        i2++;
        continue;
      }
      const eq = s.indexOf("=", i2);
      if (eq < 0) throw new Error("Malformed attribute");
      const name = s.slice(i2, eq).trim();
      let k = eq + 1;
      while (k < n && WS.has(s.charCodeAt(k))) k++;
      const q = s.charCodeAt(k);
      if (q !== 34 && q !== 39) throw new Error("Unquoted attribute value");
      const endQ = s.indexOf(String.fromCharCode(q), k + 1);
      if (endQ < 0) throw new Error("Unterminated attribute value");
      el.attrs.push([name, normalizeAttrValue(s.slice(k + 1, endQ))]);
      i2 = endQ + 1;
    }
    if (!selfClosed) cur = el;
  }
  if (cur !== doc) throw new Error("Unclosed element at end of document");
  if (!doc.documentElement) throw new Error("Empty XML document");
  return doc;
}
function escText(s) {
  if (!/[&<>\r]/.test(s)) return s;
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\r/g, "&#13;");
}
function escAttr(s) {
  if (!/[&<>"\t\n\r]/.test(s)) return s;
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\t/g, "&#9;").replace(/\n/g, "&#10;").replace(/\r/g, "&#13;");
}
function serializeFastXml(node) {
  const out = [];
  const write = (n) => {
    switch (n.nodeType) {
      case ELEMENT_NODE: {
        const el = n;
        out.push("<", el.tagName);
        for (let i2 = 0; i2 < el.attrs.length; i2++) {
          const [an, av] = el.attrs[i2];
          out.push(" ", an, '="', escAttr(av), '"');
        }
        if (el.childNodes.length === 0) {
          out.push("/>");
        } else {
          out.push(">");
          for (const c of el.childNodes) write(c);
          out.push("</", el.tagName, ">");
        }
        break;
      }
      case TEXT_NODE:
        out.push(escText(n.data));
        break;
      case CDATA_NODE:
        out.push("<![CDATA[", n.data, "]]>");
        break;
      case COMMENT_NODE:
        out.push("<!--", n.data, "-->");
        break;
      case DOCUMENT_NODE:
        for (const c of n.childNodes) write(c);
        break;
    }
  };
  write(node);
  return out.join("");
}
function findChild(element, tagName) {
  for (let i2 = 0; i2 < element.childNodes.length; i2++) {
    const child = element.childNodes[i2];
    if (child.nodeType === 1 && child.tagName === tagName) {
      return child;
    }
  }
  return null;
}
function findChildren(element, tagName) {
  const result = [];
  for (let i2 = 0; i2 < element.childNodes.length; i2++) {
    const child = element.childNodes[i2];
    if (child.nodeType === 1 && child.tagName === tagName) {
      result.push(child);
    }
  }
  return result;
}
function findChildrenSdtTransparent(element, tagName) {
  const wanted = typeof tagName === "string" ? [tagName] : tagName;
  const result = [];
  const visit = (parent, depth) => {
    if (depth > MAX_SDT_NESTING_DEPTH) return;
    for (let i2 = 0; i2 < parent.childNodes.length; i2++) {
      const child = parent.childNodes[i2];
      if (child.nodeType !== 1) continue;
      const el = child;
      if (wanted.includes(el.tagName)) {
        result.push(el);
      } else if (el.tagName === "w:sdt" || el.tagName === "w:sdtContent") {
        visit(el, depth + 1);
      }
    }
  };
  visit(element, 0);
  return result;
}
var MAX_SDT_NESTING_DEPTH = 100;
function findAllDescendants(element, tagName) {
  return Array.from(element.getElementsByTagName(tagName));
}
function parseXml(xmlString) {
  if (xmlString.startsWith("\uFEFF")) {
    xmlString = xmlString.slice(1);
  }
  return parseFastXml(xmlString);
}
function serializeXml(node) {
  let xml = serializeFastXml(node);
  const rootTagRegex = /<([a-zA-Z0-9_:]+)(\s+[^>]+?)(>|\/>)/;
  const match = rootTagRegex.exec(xml);
  if (match && !match[1].startsWith("?")) {
    const index = match.index;
    const textBefore = xml.substring(0, index);
    const isRoot = !textBefore.includes("<") || textBefore.trim().startsWith("<?xml") && (textBefore.match(/</g) || []).length === 1;
    if (isRoot) {
      const fullTag = match[0];
      const elemStart = `<${match[1]}`;
      const attrsStr = match[2];
      const tagEnd = match[3];
      const attrRegex = /([a-zA-Z0-9_:]+)\s*=\s*(["'])(.*?)\2/g;
      const attrs = [];
      let m;
      while ((m = attrRegex.exec(attrsStr)) !== null) {
        attrs.push(m[0].trim());
      }
      attrs.sort((a, b) => {
        const aName = a.split("=")[0].trim();
        const bName = b.split("=")[0].trim();
        const aIsXmlns = aName.startsWith("xmlns");
        const bIsXmlns = bName.startsWith("xmlns");
        if (aIsXmlns && !bIsXmlns) return -1;
        if (!aIsXmlns && bIsXmlns) return 1;
        return aName < bName ? -1 : aName > bName ? 1 : 0;
      });
      const newTag = attrs.length > 0 ? `${elemStart} ${attrs.join(" ")}${tagEnd}` : `${elemStart}${tagEnd}`;
      xml = xml.substring(0, index) + newTag + xml.substring(index + fullTag.length);
    }
  }
  return xml;
}
var _GRAPHIC_PAYLOAD_TAGS = /* @__PURE__ */ new Set([
  "w:drawing",
  "w:object",
  "w:pict"
]);
function activeAlternateContentBranch(acEl) {
  for (const wrapperTag of ["mc:Choice", "mc:Fallback"]) {
    for (const wrapper of findChildren(acEl, wrapperTag)) {
      for (let i2 = 0; i2 < wrapper.childNodes.length; i2++) {
        const g = wrapper.childNodes[i2];
        if (g.nodeType === 1 && _GRAPHIC_PAYLOAD_TAGS.has(g.tagName)) {
          return wrapper;
        }
      }
    }
  }
  return null;
}
var ST_LONG_HEX_NUMBER_MIN = 1;
var ST_LONG_HEX_NUMBER_MAX = 2147483647;
function toLongHexNumber(value) {
  const masked = (value & ST_LONG_HEX_NUMBER_MAX) >>> 0;
  return (masked || ST_LONG_HEX_NUMBER_MIN).toString(16).toUpperCase().padStart(8, "0");
}
function generateLongHexNumber() {
  const span = ST_LONG_HEX_NUMBER_MAX - ST_LONG_HEX_NUMBER_MIN + 1;
  return toLongHexNumber(ST_LONG_HEX_NUMBER_MIN + Math.floor(Math.random() * span));
}
function isWordReadableLongHexNumber(value) {
  if (!/^[0-9A-Fa-f]{1,8}$/.test(value)) return false;
  const number = parseInt(value, 16);
  return number >= ST_LONG_HEX_NUMBER_MIN && number <= ST_LONG_HEX_NUMBER_MAX;
}
var CACHE_KEY = "__adeu_wp_index_cache";
var CLEAN_INC_KEY = "__adeu_clean_inc";
function docInc(ownerDoc) {
  return typeof ownerDoc._inc === "number" ? ownerDoc._inc : null;
}
function markPartClean(ownerDoc) {
  const inc = docInc(ownerDoc);
  if (inc !== null) ownerDoc[CLEAN_INC_KEY] = inc;
}
function isPartClean(ownerDoc) {
  const inc = docInc(ownerDoc);
  return inc !== null && ownerDoc[CLEAN_INC_KEY] === inc;
}
function buildWpIndexMap(ownerDoc) {
  const map = /* @__PURE__ */ new Map();
  const root = ownerDoc.documentElement;
  if (!root) return map;
  let i2 = 0;
  if (root.nodeType === 1 && root.tagName === "w:p") map.set(root, i2++);
  const nodes = [root];
  const cursors = [0];
  while (nodes.length) {
    const top = nodes.length - 1;
    const children = nodes[top].childNodes;
    if (!children || cursors[top] >= children.length) {
      nodes.pop();
      cursors.pop();
      continue;
    }
    const child = children[cursors[top]++];
    if (child.nodeType === 1) {
      if (child.tagName === "w:p") map.set(child, i2++);
      nodes.push(child);
      cursors.push(0);
    }
  }
  return map;
}
function wpDocumentOrderIndex(ownerDoc, target) {
  const inc = docInc(ownerDoc);
  let cache = ownerDoc[CACHE_KEY];
  if (!cache || inc === null || cache.inc !== inc || !cache.map.has(target)) {
    cache = { inc: inc ?? NaN, map: buildWpIndexMap(ownerDoc) };
    ownerDoc[CACHE_KEY] = cache;
  }
  const idx = cache.map.get(target);
  return idx === void 0 ? -1 : idx;
}
function resyncAfterOwnAttributeMutation(ownerDoc) {
  const cache = ownerDoc[CACHE_KEY];
  const inc = docInc(ownerDoc);
  if (cache && inc !== null) cache.inc = inc;
}
function resolve_cell_anchor(cell_element, is_empty) {
  let firstP = cell_element.getElementsByTagName("w:p")[0];
  let paraId = firstP ? firstP.getAttribute("w14:paraId") : null;
  if (!paraId && is_empty) {
    const ownerDoc = cell_element.ownerDocument;
    const wasClean = isPartClean(ownerDoc);
    if (!firstP) {
      firstP = ownerDoc.createElement("w:p");
      cell_element.appendChild(firstP);
    }
    const index = wpDocumentOrderIndex(ownerDoc, firstP);
    let hash = 2166136261;
    const str = `fallback-paraId-${index}`;
    for (let i2 = 0; i2 < str.length; i2++) {
      hash ^= str.charCodeAt(i2);
      hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
    }
    paraId = toLongHexNumber(hash);
    firstP.setAttribute("w14:paraId", paraId);
    resyncAfterOwnAttributeMutation(ownerDoc);
    if (wasClean) markPartClean(ownerDoc);
  }
  return { paraId, firstP };
}
var Relationship = class {
  constructor(id, type, target, isExternal) {
    this.id = id;
    this.type = type;
    this.target = target;
    this.isExternal = isExternal;
  }
  id;
  type;
  target;
  isExternal;
};
var Part = class {
  constructor(partname, blob, element, contentType) {
    this.partname = partname;
    this.blob = blob;
    this.contentType = contentType;
    this._element = element;
  }
  partname;
  blob;
  contentType;
  rels = /* @__PURE__ */ new Map();
  _element;
  package;
  addRelationship(id, type, target, isExternal = false) {
    this.rels.set(id, new Relationship(id, type, target, isExternal));
    if (this.partname.endsWith(".rels")) {
      const doc = this._element.ownerDocument;
      if (doc) {
        const relEl = doc.createElementNS(
          "http://schemas.openxmlformats.org/package/2006/relationships",
          "Relationship"
        );
        relEl.setAttribute("Id", id);
        relEl.setAttribute("Type", type);
        relEl.setAttribute("Target", target);
        if (isExternal) relEl.setAttribute("TargetMode", "External");
        this._element.appendChild(relEl);
      }
    }
  }
};
var DocxPackage = class {
  constructor(unzipped) {
    this.unzipped = unzipped;
  }
  unzipped;
  parts = [];
  mainDocumentPart;
  getPartByPath(path) {
    const searchPath = path.startsWith("/") ? path.substring(1) : path;
    return this.parts.find(
      (p) => p.partname === searchPath || p.partname === "/" + searchPath
    );
  }
  nextPartname(pattern) {
    let i2 = 1;
    while (true) {
      const candidate = pattern.replace("%d", i2 === 1 ? "" : i2.toString());
      if (!this.getPartByPath(candidate)) return candidate;
      i2++;
    }
  }
  addPart(partname, contentType, xmlString) {
    const doc = parseXml(xmlString);
    const part = new Part(
      partname,
      xmlString,
      doc.documentElement,
      contentType
    );
    part.package = this;
    this.parts.push(part);
    const ctPart = this.getPartByPath("[Content_Types].xml");
    if (ctPart) {
      const docCT = ctPart._element.ownerDocument;
      if (docCT) {
        const override = docCT.createElement("Override");
        override.setAttribute("PartName", partname);
        override.setAttribute("ContentType", contentType);
        ctPart._element.appendChild(override);
      }
    }
    return part;
  }
  getOrCreateRelsPart(sourcePartname) {
    const parts = sourcePartname.split("/");
    const file = parts.pop();
    const relsPath = parts.join("/") + "/_rels/" + file + ".rels";
    let relsPart = this.getPartByPath(relsPath);
    if (!relsPart) {
      const xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`;
      relsPart = this.addPart(
        relsPath,
        "application/vnd.openxmlformats-package.relationships+xml",
        xml
      );
    }
    return relsPart;
  }
};
var DocumentObject = class _DocumentObject {
  constructor(pkg, part) {
    this.pkg = pkg;
    this.part = part;
  }
  pkg;
  part;
  settings = {
    oddAndEvenPagesHeaderFooter: false
  };
  // Simplification for the TS port: sections hold header/footer refs
  sections = [];
  get element() {
    return findChild(this.part._element, "w:body") || this.part._element;
  }
  /**
   * Main entrypoint for loading a DOCX buffer into the DOM wrapper.
   *
   * `opts.onPart(done, total)` is an optional progress hook awaited every
   * `partTickEvery` parsed parts (default 200). Long loads (thousands of
   * parts) use it to surface progress to MCP clients and to yield the event
   * loop so those notifications actually flush. Zero overhead when omitted.
   */
  static async load(buffer, opts) {
    const u82 = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
    const unzipped = unzipSync(u82);
    const pkg = new DocxPackage(unzipped);
    const ctFile = unzipped["[Content_Types].xml"];
    let contentTypes = {};
    if (ctFile) {
      const ctXml = parseXml(strFromU8(ctFile));
      const overrides = findAllDescendants(ctXml.documentElement, "Override");
      for (const override of overrides) {
        contentTypes[override.getAttribute("PartName") || ""] = override.getAttribute("ContentType") || "";
      }
    }
    const onPart = opts?.onPart;
    const tickEvery = Math.max(1, opts?.partTickEvery ?? 200);
    let totalXmlParts = 0;
    if (onPart) {
      for (const path of Object.keys(unzipped)) {
        if (path.endsWith(".xml") || path.endsWith(".rels")) totalXmlParts++;
      }
    }
    let parsedParts = 0;
    for (const [path, fileData] of Object.entries(unzipped)) {
      if (path.endsWith(".xml") || path.endsWith(".rels")) {
        const text = strFromU8(fileData);
        const doc = parseXml(text);
        markPartClean(doc);
        const cType = contentTypes["/" + path] || "application/xml";
        const part = new Part("/" + path, text, doc.documentElement, cType);
        part.package = pkg;
        pkg.parts.push(part);
        parsedParts++;
        if (onPart && parsedParts % tickEvery === 0) {
          await onPart(parsedParts, totalXmlParts);
        }
      }
    }
    if (onPart && totalXmlParts > 0) {
      await onPart(totalXmlParts, totalXmlParts);
    }
    const mainPart = pkg.getPartByPath("word/document.xml");
    if (!mainPart) throw new Error("Invalid DOCX: Missing word/document.xml");
    pkg.mainDocumentPart = mainPart;
    const relsPart = pkg.getPartByPath("word/_rels/document.xml.rels");
    if (relsPart) {
      const relElements = findAllDescendants(relsPart._element, "Relationship");
      for (const rel of relElements) {
        const rId = rel.getAttribute("Id");
        const target = rel.getAttribute("Target");
        const type = rel.getAttribute("Type");
        const targetMode = rel.getAttribute("TargetMode");
        if (rId && target && type) {
          mainPart.rels.set(
            rId,
            new Relationship(rId, type, target, targetMode === "External")
          );
        }
      }
    }
    return new _DocumentObject(pkg, mainPart);
  }
  /** Relates `part` to the main document part and returns the new r:id. */
  relateTo(part, relType) {
    let rId = 1;
    while (this.part.rels.has(`rId${rId}`)) rId++;
    const id = `rId${rId}`;
    const target = part.partname.split("/").pop();
    this.part.rels.set(id, new Relationship(id, relType, target, false));
    const relsPart = this.pkg.getOrCreateRelsPart(this.part.partname);
    relsPart.addRelationship(id, relType, target, false);
    return id;
  }
  relateToExternal(target, relType) {
    let rId = 1;
    while (this.part.rels.has(`rId${rId}`)) rId++;
    const id = `rId${rId}`;
    this.part.rels.set(id, new Relationship(id, relType, target, true));
    const relsPart = this.pkg.getOrCreateRelsPart(this.part.partname);
    relsPart.addRelationship(id, relType, target, true);
    return id;
  }
  static KNOWN_MC_IGNORABLE_URIS = {
    w14: "http://schemas.microsoft.com/office/word/2010/wordml",
    wp14: "http://schemas.microsoft.com/office/word/2010/wordprocessingDrawing",
    w15: "http://schemas.microsoft.com/office/word/2012/wordml",
    wp15: "http://schemas.microsoft.com/office/word/2012/wordprocessingDrawing",
    w16cid: "http://schemas.microsoft.com/office/word/2016/wordml/cid",
    w16cex: "http://schemas.microsoft.com/office/word/2018/wordml/cex",
    w16sdtdh: "http://schemas.microsoft.com/office/word/2020/wordml/sdtdatahash",
    w16du: "http://schemas.microsoft.com/office/word/2023/wordml/word16du"
  };
  async save() {
    for (const part of this.pkg.parts) {
      let xmlStr = serializeXml(part._element.ownerDocument || part._element);
      let rootModified = false;
      const mcIgn = part._element.getAttribute("mc:Ignorable");
      if (mcIgn) {
        const tokens = mcIgn.trim().split(/\s+/).filter(Boolean);
        const validTokens = [];
        for (const tok of tokens) {
          const attrName = `xmlns:${tok}`;
          if (part._element.hasAttribute(attrName) || xmlStr.includes(`${attrName}=`)) {
            validTokens.push(tok);
          } else if (_DocumentObject.KNOWN_MC_IGNORABLE_URIS[tok]) {
            part._element.setAttribute(attrName, _DocumentObject.KNOWN_MC_IGNORABLE_URIS[tok]);
            validTokens.push(tok);
            rootModified = true;
          } else {
            rootModified = true;
          }
        }
        if (validTokens.length !== tokens.length) {
          if (validTokens.length > 0) {
            part._element.setAttribute("mc:Ignorable", validTokens.join(" "));
          } else {
            part._element.removeAttribute("mc:Ignorable");
          }
          rootModified = true;
        }
      }
      if (xmlStr.includes("w16du:") && !xmlStr.includes("xmlns:w16du=")) {
        part._element.setAttribute(
          "xmlns:w16du",
          "http://schemas.microsoft.com/office/word/2023/wordml/word16du"
        );
        rootModified = true;
      }
      if (rootModified) {
        xmlStr = serializeXml(part._element.ownerDocument || part._element);
      }
      if (!xmlStr.startsWith("<?xml")) {
        xmlStr = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' + xmlStr;
      }
      this.pkg.unzipped[part.partname.substring(1)] = strToU8(xmlStr);
      part.blob = xmlStr;
      const od = part._element.ownerDocument;
      if (od) markPartClean(od);
    }
    return Buffer.from(zipSync(this.pkg.unzipped));
  }
};
var EMPTY_SDT_STACK = Object.freeze([]);
var Paragraph = class {
  constructor(_element, _parent) {
    this._element = _element;
    this._parent = _parent;
  }
  _element;
  _parent;
  get text() {
    let t = "";
    const texts = this._element.getElementsByTagName("w:t");
    for (let i2 = 0; i2 < texts.length; i2++) {
      t += texts[i2].textContent || "";
    }
    return t;
  }
};
var Run = class {
  constructor(_element, _parent) {
    this._element = _element;
    this._parent = _parent;
  }
  _element;
  _parent;
  /**
   * Projected text that OVERRIDES the run's own `w:t` content.
   *
   * Set for exactly one thing today: the mark inside a checkbox control's
   * `[x]` / `[ ]` token (spec-projection.md §4), where a `U+2612` glyph run
   * projects as `x`. The substitution is one character for one character, so
   * every offset and span-splitting calculation downstream is unaffected.
   *
   * The python twin reaches this through `ProjectedRun.proj_text`, which is
   * computed during traversal; node's `Run` is a lazy wrapper, so the override
   * rides on the instance instead. `get_run_text` honours it, and
   * `get_run_style_markers` returns no markers for it — the mark is chrome and
   * a bold glyph run must not project `[**x**]`.
   */
  projTextOverride;
  /**
   * The content controls enclosing this run, outermost first.
   *
   * Carried on the run rather than derived later because the traversal is the
   * only place that knows it cheaply - it already walks into every `w:sdt`, so
   * maintaining a stack costs one push and one pop per control, whereas
   * recovering the same fact afterwards means an ancestor walk per run and
   * there are 559 K of them on the stress document.
   *
   * This deliberately tracks EVERY control, not just the anchored ones that
   * project `{#cc:N}` tokens. The write gates (CC-4) must see picture,
   * repeating and building-block controls too - a lock on one of those is just
   * as real - and those emit no `sdt_start`/`sdt_end` events at all. Structure
   * and projection are separate concerns; this is the structure.
   */
  sdtStack = EMPTY_SDT_STACK;
};
var Cell = class {
  constructor(_element, _parent) {
    this._element = _element;
    this._parent = _parent;
  }
  _element;
  _parent;
};
var Row = class {
  constructor(_element, _parent) {
    this._element = _element;
    this._parent = _parent;
    for (const tc of findChildrenSdtTransparent(this._element, "w:tc")) {
      this.cells.push(new Cell(tc, this));
    }
  }
  _element;
  _parent;
  cells = [];
};
var Table = class {
  constructor(_element, _parent) {
    this._element = _element;
    this._parent = _parent;
    for (const tr of findChildrenSdtTransparent(this._element, "w:tr")) {
      this.rows.push(new Row(tr, this));
    }
  }
  _element;
  _parent;
  rows = [];
};
var NotesPart = class {
  constructor(part, note_type) {
    this.part = part;
    this.note_type = note_type;
    this._element = part._element;
  }
  part;
  note_type;
  _element;
};
var TextboxPart = class {
  constructor(_element, owner, opts) {
    this._element = _element;
    this.part = owner?.part || owner;
    this.in_deleted_anchor = opts?.in_deleted_anchor ?? false;
    this.in_inserted_anchor = opts?.in_inserted_anchor ?? false;
  }
  _element;
  part;
  in_deleted_anchor;
  in_inserted_anchor;
};
var FootnoteItem = class {
  constructor(_element, _parent, note_type) {
    this._element = _element;
    this._parent = _parent;
    this.note_type = note_type;
    this.id = _element.getAttribute("w:id") || "";
    this.part = _parent.part;
  }
  _element;
  _parent;
  note_type;
  id;
  part;
};
var QN_W_SDT = "w:sdt";
var QN_W_SDTPR = "w:sdtPr";
var QN_W_SDTCONTENT = "w:sdtContent";
var CLASS_PROBES = [
  ["checkbox", "w14:checkbox"],
  ["dropdown", "w:dropDownList"],
  ["combobox", "w:comboBox"],
  ["date", "w:date"],
  ["picture", "w:picture"],
  ["building-block", "w:docPartObj"],
  ["building-block", "w:docPartList"],
  ["group", "w:group"],
  ["repeating", "w15:repeatingSection"],
  ["repeating-item", "w15:repeatingSectionItem"],
  ["text", "w:text"]
];
var UNANCHORED_CLASSES = /* @__PURE__ */ new Set([
  "checkbox",
  "picture",
  "building-block",
  "repeating",
  "repeating-item"
]);
var CONTENT_LOCK_VALUES = /* @__PURE__ */ new Set([
  "sdtContentLocked",
  "contentLocked"
]);
function val(element) {
  if (!element) return null;
  return element.getAttribute("w:val") ?? element.getAttribute("w14:val");
}
function isAnchored(info) {
  if (UNANCHORED_CLASSES.has(info.cls)) return false;
  if (info.cls === "richtext" && info.hasNestedSdt) return false;
  return true;
}
function openToken(info) {
  const flags = info.flags.map((f) => ` ${f}`).join("");
  return `{#cc:${info.ordinal}${flags}}`;
}
function closeToken(info) {
  return `{#/cc:${info.ordinal}}`;
}
var BALLOT_GLYPHS = /* @__PURE__ */ new Set([
  "\u2610",
  "\u2611",
  "\u2612"
]);
var CHECKBOX_OPEN = "[";
var CHECKBOX_CLOSE = "]";
function checkboxMark(info) {
  return info.checked ? "x" : " ";
}
function classifySdt(sdtElement, ordinal = 0) {
  const sdtPr2 = findChild(sdtElement, QN_W_SDTPR);
  let cls = "richtext";
  if (sdtPr2) {
    for (const [name, probe] of CLASS_PROBES) {
      if (findChild(sdtPr2, probe)) {
        cls = name;
        break;
      }
    }
  }
  const alias = val(sdtPr2 ? findChild(sdtPr2, "w:alias") : null);
  const tag = val(sdtPr2 ? findChild(sdtPr2, "w:tag") : null);
  const sdtId = val(sdtPr2 ? findChild(sdtPr2, "w:id") : null);
  const lockVal = val(sdtPr2 ? findChild(sdtPr2, "w:lock") : null);
  const contentLocked = lockVal !== null && CONTENT_LOCK_VALUES.has(lockVal);
  const deleteLocked = lockVal === "sdtLocked" || lockVal === "sdtContentLocked";
  const binding = sdtPr2 ? findChild(sdtPr2, "w:dataBinding") : null;
  const bound = !!binding;
  const bindingXpath = binding ? binding.getAttribute("w:xpath") : null;
  const storeItemId = binding ? binding.getAttribute("w:storeItemID") : null;
  const prefixMappings = binding ? binding.getAttribute("w:prefixMappings") : null;
  const showingPlaceholder = !!(sdtPr2 && findChild(sdtPr2, "w:showingPlcHdr"));
  const temporaryEl = sdtPr2 ? findChild(sdtPr2, "w:temporary") : null;
  const temporaryVal = temporaryEl ? val(temporaryEl) : null;
  const temporary = !!temporaryEl && (temporaryVal === null || ["1", "true", "on"].includes(temporaryVal));
  const content = findChild(sdtElement, QN_W_SDTCONTENT);
  let placeholderText = null;
  if (showingPlaceholder && content) {
    const ghost = findAllDescendants(content, "w:t").map((t) => t.textContent ?? "").join("").trim();
    placeholderText = ghost || null;
  }
  let options = [];
  if (cls === "dropdown" || cls === "combobox") {
    const listEl = sdtPr2 ? findChild(sdtPr2, cls === "dropdown" ? "w:dropDownList" : "w:comboBox") : null;
    if (listEl) {
      const items = [];
      for (const child of Array.from(listEl.childNodes)) {
        if (child.nodeType !== 1 || child.tagName !== "w:listItem") continue;
        const display = child.getAttribute("w:displayText");
        const value = child.getAttribute("w:value");
        items.push([display ?? value ?? "", value ?? display ?? ""]);
      }
      options = items;
    }
  }
  let checked = null;
  if (cls === "checkbox") {
    const cb = sdtPr2 ? findChild(sdtPr2, "w14:checkbox") : null;
    const raw = val(cb ? findChild(cb, "w14:checked") : null);
    checked = raw === "1" || raw === "true";
  }
  let dateFormat = null;
  if (cls === "date") {
    const dateEl = sdtPr2 ? findChild(sdtPr2, "w:date") : null;
    dateFormat = val(dateEl ? findChild(dateEl, "w:dateFormat") : null);
  }
  const hasNestedSdt = !!content && findAllDescendants(content, QN_W_SDT).length > 0;
  const flags = [];
  if (contentLocked && cls !== "group") flags.push("locked");
  if (bound) flags.push("bound");
  if (cls === "group") flags.push("group");
  return {
    element: sdtElement,
    cls,
    alias,
    tag,
    sdtId,
    contentLocked,
    deleteLocked,
    bound,
    bindingXpath,
    storeItemId,
    prefixMappings,
    showingPlaceholder,
    placeholderText,
    temporary,
    options,
    checked,
    dateFormat,
    hasNestedSdt,
    ordinal,
    flags
  };
}
function iterSdtElementsInOrder(partElement2) {
  if (!partElement2) return [];
  const out = [];
  const walk = (el) => {
    const children = el?.childNodes;
    if (!children) return;
    for (let i2 = 0; i2 < children.length; i2++) {
      const child = children[i2];
      if (!child || child.nodeType !== 1) continue;
      const tag = child.tagName;
      if (tag === "mc:AlternateContent") {
        const branch = activeAlternateContentBranch(child);
        if (branch) walk(branch);
        continue;
      }
      if (tag === "w:txbxContent") {
        continue;
      }
      if (tag === QN_W_SDT) {
        out.push(child);
      }
      walk(child);
    }
  };
  walk(partElement2);
  return out;
}
function assignOrdinals(partElements) {
  const infos = /* @__PURE__ */ new Map();
  let ordinal = 0;
  for (const partElement2 of partElements) {
    for (const el of iterSdtElementsInOrder(partElement2)) {
      ordinal += 1;
      infos.set(el, classifySdt(el, ordinal));
    }
  }
  return infos;
}
var SDT_EVENT_TYPES = /* @__PURE__ */ new Set([
  "sdt_start",
  "sdt_end",
  "checkbox_start",
  "checkbox_mark",
  "checkbox_end"
]);
function isSdtEvent(item) {
  return !!item && SDT_EVENT_TYPES.has(item.type) && "info" in item;
}
var CHECKBOX_CHROME_EVENTS = [
  "checkbox_start",
  "checkbox_mark",
  "checkbox_end"
];
function nextClosesCheckbox(items, i2) {
  const next = i2 + 1 < items.length ? items[i2 + 1] : null;
  return isSdtEvent(next) && next.type === "checkbox_end";
}
function partElement(part) {
  return part?.element ?? part?._element ?? part;
}
var BlockSdt = class {
  constructor(element) {
    this.element = element;
  }
  element;
};
function wrappingSdt(element) {
  const parent = element?.parentNode;
  if (parent && parent.tagName === QN_W_SDTCONTENT) {
    const grandparent = parent.parentNode;
    if (grandparent && grandparent.tagName === QN_W_SDT) return grandparent;
  }
  return null;
}
var NS = {
  w: "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
  w14: "http://schemas.microsoft.com/office/word/2010/wordml",
  w15: "http://schemas.microsoft.com/office/word/2012/wordml",
  w16cid: "http://schemas.microsoft.com/office/word/2016/wordml/cid",
  w16cex: "http://schemas.microsoft.com/office/word/2018/wordml/cex",
  mc: "http://schemas.openxmlformats.org/markup-compatibility/2006"
};
var CT = {
  COMMENTS: "application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml",
  EXTENDED: "application/vnd.openxmlformats-officedocument.wordprocessingml.commentsExtended+xml",
  IDS: "application/vnd.openxmlformats-officedocument.wordprocessingml.commentsIds+xml",
  EXTENSIBLE: "application/vnd.openxmlformats-officedocument.wordprocessingml.commentsExtensible+xml",
  STYLES: "application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"
};
var RT = {
  COMMENTS: "http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments",
  EXTENDED: "http://schemas.microsoft.com/office/2011/relationships/commentsExtended",
  IDS: "http://schemas.microsoft.com/office/2016/09/relationships/commentsIds",
  EXTENSIBLE: "http://schemas.microsoft.com/office/2018/08/relationships/commentsExtensible",
  STYLES: "http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles"
};
var PARA_ID_ATTRIBUTES = [
  "w14:paraId",
  "w15:paraId",
  "w15:paraIdParent",
  "w16cid:paraId"
];
var DURABLE_ID_ATTRIBUTES = ["w16cid:durableId", "w16cex:durableId"];
var STANDALONE_ID_ATTRIBUTES = [
  "w14:textId",
  "w:rsidR",
  "w:rsidRPr",
  "w:rsidRDefault",
  "w:rsidP",
  "w:rsidDel",
  "w:rsidTr"
];
var COMMENT_STYLE_SPECS = [
  {
    style_id: "CommentReference",
    type: "character",
    name: "annotation reference",
    based_on: "DefaultParagraphFont",
    half_points: "16"
  },
  {
    style_id: "CommentText",
    type: "paragraph",
    name: "annotation text",
    based_on: "Normal",
    half_points: "20"
  }
];
var CommentThreadingError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "CommentThreadingError";
  }
};
function* walkElements(element) {
  yield element;
  for (let i2 = 0; i2 < element.childNodes.length; i2++) {
    const child = element.childNodes[i2];
    if (child.nodeType === 1) yield* walkElements(child);
  }
}
var CommentsManager = class _CommentsManager {
  constructor(doc) {
    this.doc = doc;
  }
  doc;
  _commentsPart = null;
  _extendedPart = null;
  _idsPart = null;
  _extensiblePart = null;
  _nextId = null;
  get commentsPart() {
    if (!this._commentsPart) {
      this._commentsPart = this._getOrCreateCommentsPart();
      this._ensureNamespaces();
    }
    return this._commentsPart;
  }
  get extendedPart() {
    if (!this._extendedPart) this._extendedPart = this._getOrCreateExtendedPart();
    return this._extendedPart;
  }
  get idsPart() {
    if (!this._idsPart) this._idsPart = this._getOrCreateIdsPart();
    return this._idsPart;
  }
  get extensiblePart() {
    if (!this._extensiblePart) this._extensiblePart = this._getOrCreateExtensiblePart();
    return this._extensiblePart;
  }
  get nextId() {
    if (this._nextId === null) this._nextId = this._getNextCommentId();
    return this._nextId;
  }
  set nextId(value) {
    this._nextId = value;
  }
  _getExistingPartByType(contentType) {
    return this.doc.pkg.parts.find((p) => p.contentType === contentType) || null;
  }
  _linkPart(part, relType) {
    for (const rel of this.doc.part.rels.values()) {
      if (!rel.isExternal && rel.target === part.partname.split("/").pop()) {
        return part;
      }
    }
    this.doc.relateTo(part, relType);
    return part;
  }
  _getOrCreateCommentsPart() {
    let part = this._getExistingPartByType(CT.COMMENTS);
    if (part) return this._linkPart(part, RT.COMMENTS);
    const partname = this.doc.pkg.nextPartname("/word/comments%d.xml");
    const xml = `<w:comments xmlns:w="${NS.w}" xmlns:w14="${NS.w14}" xmlns:w15="${NS.w15}" xmlns:w16cid="${NS.w16cid}" xmlns:w16cex="${NS.w16cex}" xmlns:mc="${NS.mc}" mc:Ignorable="w14 w15 w16cid w16cex"></w:comments>`;
    part = this.doc.pkg.addPart(partname, CT.COMMENTS, xml);
    this.doc.relateTo(part, RT.COMMENTS);
    return part;
  }
  _getOrCreateExtendedPart() {
    let part = this._getExistingPartByType(CT.EXTENDED);
    if (part) return this._linkPart(part, RT.EXTENDED);
    const partname = this.doc.pkg.nextPartname("/word/commentsExtended%d.xml");
    const xml = `<w15:commentsEx xmlns:w15="${NS.w15}"></w15:commentsEx>`;
    part = this.doc.pkg.addPart(partname, CT.EXTENDED, xml);
    this.doc.relateTo(part, RT.EXTENDED);
    return part;
  }
  _getOrCreateIdsPart() {
    let part = this._getExistingPartByType(CT.IDS);
    if (part) return this._linkPart(part, RT.IDS);
    const partname = this.doc.pkg.nextPartname("/word/commentsIds%d.xml");
    const xml = `<w16cid:commentsIds xmlns:w16cid="${NS.w16cid}"></w16cid:commentsIds>`;
    part = this.doc.pkg.addPart(partname, CT.IDS, xml);
    this.doc.relateTo(part, RT.IDS);
    return part;
  }
  _getOrCreateExtensiblePart() {
    let part = this._getExistingPartByType(CT.EXTENSIBLE);
    if (part) return this._linkPart(part, RT.EXTENSIBLE);
    const partname = this.doc.pkg.nextPartname("/word/commentsExtensible%d.xml");
    const xml = `<w16cex:commentsExtensible xmlns:w16cex="${NS.w16cex}"></w16cex:commentsExtensible>`;
    part = this.doc.pkg.addPart(partname, CT.EXTENSIBLE, xml);
    this.doc.relateTo(part, RT.EXTENSIBLE);
    return part;
  }
  _ensureNamespaces() {
    const root = this._commentsPart?._element;
    if (!root) return;
    const required = [
      ["w", NS.w],
      ["w14", NS.w14],
      ["w15", NS.w15],
      ["w16cid", NS.w16cid],
      ["w16cex", NS.w16cex],
      ["mc", NS.mc]
    ];
    for (const [prefix, uri] of required) {
      if (root.getAttribute(`xmlns:${prefix}`) !== uri) {
        root.setAttribute(`xmlns:${prefix}`, uri);
      }
    }
    const ignorable = (root.getAttribute("mc:Ignorable") || "").split(/\s+/).filter(Boolean);
    const merged = [.../* @__PURE__ */ new Set([...ignorable, "w14", "w15", "w16cid", "w16cex"])].join(" ");
    if (merged !== ignorable.join(" ")) {
      root.setAttribute("mc:Ignorable", merged);
    }
  }
  /**
   * Defines `CommentReference` / `CommentText` in word/styles.xml unless the
   * document already carries them.
   *
   * Word resolves `<w:rStyle w:val="CommentReference"/>` against styles.xml and
   * silently ignores an undefined id, so without these definitions the
   * reference marker inherits the surrounding run size instead of the 8pt
   * superscript Word writes natively. See COMMENT_STYLE_SPECS.
   *
   * Mirrors `_ensure_comment_styles` in python/src/adeu/redline/comments.py.
   */
  _ensureCommentStyles() {
    const stylesPart = this._getOrCreateStylesPart();
    const stylesEl = stylesPart._element;
    const definedIds = /* @__PURE__ */ new Set();
    const definedNames = /* @__PURE__ */ new Set();
    for (const s of findChildren(stylesEl, "w:style")) {
      const sid = s.getAttribute("w:styleId");
      if (sid) definedIds.add(sid);
      const nameEl = findChild(s, "w:name");
      const name = nameEl ? nameEl.getAttribute("w:val") : null;
      if (name) definedNames.add(name.trim().toLowerCase());
    }
    const xmlDoc = stylesEl.ownerDocument;
    let added = 0;
    for (const spec of COMMENT_STYLE_SPECS) {
      if (definedIds.has(spec.style_id)) continue;
      if (definedNames.has(spec.name)) continue;
      stylesEl.appendChild(
        _CommentsManager._buildCommentStyle(xmlDoc, spec, definedIds)
      );
      definedIds.add(spec.style_id);
      definedNames.add(spec.name);
      added++;
    }
    if (added === 0) return;
    delete this.doc.pkg._adeu_style_cache;
  }
  /**
   * The document's `<w:styles>` part, created (with its content-type override
   * and its document relationship) when the package has none.
   *
   * Content type first, partname second: a package may keep its styles at a
   * non-canonical partname, and adding a SECOND styles part next to it would
   * leave two `styles` relationships for Word to choose between.
   */
  _getOrCreateStylesPart() {
    const existing = this._getExistingPartByType(CT.STYLES) ?? this.doc.pkg.getPartByPath("word/styles.xml");
    if (existing) return this._linkPart(existing, RT.STYLES);
    const xml = `<w:styles xmlns:w="${NS.w}"></w:styles>`;
    const part = this.doc.pkg.addPart("/word/styles.xml", CT.STYLES, xml);
    this.doc.relateTo(part, RT.STYLES);
    return part;
  }
  /**
   * One `<w:style>` in ISO/IEC 29500 CT_Style child order: name, basedOn,
   * uiPriority, semiHidden, unhideWhenUsed, rPr. Do not reorder.
   *
   * Takes the owning document because element creation goes through it; the
   * Python twin is a plain staticmethod for the same reason lxml does not need
   * one.
   */
  static _buildCommentStyle(xmlDoc, spec, definedIds) {
    const style = xmlDoc.createElement("w:style");
    style.setAttribute("w:type", spec.type);
    style.setAttribute("w:styleId", spec.style_id);
    const nameEl = xmlDoc.createElement("w:name");
    nameEl.setAttribute("w:val", spec.name);
    style.appendChild(nameEl);
    if (definedIds.has(spec.based_on)) {
      const basedOn = xmlDoc.createElement("w:basedOn");
      basedOn.setAttribute("w:val", spec.based_on);
      style.appendChild(basedOn);
    }
    const uiPriority = xmlDoc.createElement("w:uiPriority");
    uiPriority.setAttribute("w:val", "99");
    style.appendChild(uiPriority);
    style.appendChild(xmlDoc.createElement("w:semiHidden"));
    style.appendChild(xmlDoc.createElement("w:unhideWhenUsed"));
    const rPr = xmlDoc.createElement("w:rPr");
    const sz = xmlDoc.createElement("w:sz");
    sz.setAttribute("w:val", spec.half_points);
    rPr.appendChild(sz);
    const szCs = xmlDoc.createElement("w:szCs");
    szCs.setAttribute("w:val", spec.half_points);
    rPr.appendChild(szCs);
    style.appendChild(rPr);
    return style;
  }
  _getNextCommentId() {
    const ids = [0];
    const part = this._getExistingPartByType(CT.COMMENTS);
    if (part) {
      const comments = findAllDescendants(part._element, "w:comment");
      for (const c of comments) {
        const idStr = c.getAttribute("w:id");
        if (idStr) ids.push(parseInt(idStr, 10) || 0);
      }
    }
    return Math.max(...ids) + 1;
  }
  // Every id below is an ST_LongHexNumber and comes from ONE generator.
  //
  // These stay as named aliases only so the call sites read as what they mint;
  // they must never diverge. Word parses ST_LongHexNumber as a SIGNED 32-bit
  // integer for ALL of them, silently discarding and regenerating anything
  // outside (0x00000000, 0x80000000) — an out-of-range paraId drops replies
  // out of their thread (B5), an out-of-range durableId collapses the comment's
  // anchor (B3), and a zero paraId makes Word reject the file outright. The
  // earlier belief that only durableId was constrained is what produced B5;
  // see docx/long-hex-number.ts and BUG_paraId_signed_int32_thread_collapse.md.
  /** `w14:paraId` (threading identity) and `w:rsid*` (revision grouping). */
  _generateHexId() {
    return generateLongHexNumber();
  }
  /** `w16cid:durableId` — the identity the comment anchor binds to. */
  _generateDurableId() {
    return generateLongHexNumber();
  }
  _getInitials(author) {
    if (!author) return "";
    return author.split(" ").filter(Boolean).map((p) => p[0]).join("").toUpperCase();
  }
  /**
   * True when the package already carries a comments part (loaded or not).
   *
   * Read paths must use this guard instead of testing the raw backing field
   * `_commentsPart`: on a fresh manager that field is null until the lazy
   * `commentsPart` getter populates it, so guarding on it silently no-ops even
   * though the document HAS comments (Python's _has_comments_part, QA
   * 2026-07-17 F3 — the Node twin kept the stale field check). Checking the
   * package keeps the other guarantee: a document with no comments part never
   * has one created as a side effect of a read.
   */
  _hasCommentsPart() {
    return this._commentsPart !== null || this._getExistingPartByType(CT.COMMENTS) !== null;
  }
  _findParaIdForComment(commentId) {
    if (!this._hasCommentsPart()) return null;
    for (const c of findAllDescendants(this.commentsPart._element, "w:comment")) {
      if (c.getAttribute("w:id") === commentId) {
        for (const p of findAllDescendants(c, "w:p")) {
          const pid = p.getAttribute("w14:paraId");
          if (pid) return pid;
        }
      }
    }
    return null;
  }
  _findThreadRootParaId(commentId) {
    const directParaId = this._findParaIdForComment(commentId);
    const extPart = this._getExistingPartByType(CT.EXTENDED);
    if (!directParaId || !extPart) return directParaId;
    for (let i2 = 0; i2 < extPart._element.childNodes.length; i2++) {
      const child = extPart._element.childNodes[i2];
      if (child.nodeType !== 1) continue;
      if (child.getAttribute("w15:paraId") === directParaId) {
        const parent = child.getAttribute("w15:paraIdParent");
        if (parent) return parent;
      }
    }
    return directParaId;
  }
  /**
   * Gives an existing comment a modern paragraph identity so a reply can thread
   * onto it, returning that paraId (null if the comment does not exist, or has
   * no paragraph to identify).
   *
   * A comment written by pre-2013 Word — or by any generator that skips the
   * modern-comments extensions — has no `w14:paraId`, so `_findThreadRootParaId`
   * resolves nothing and `w15:paraIdParent` never gets written: the "reply"
   * silently becomes a second top-level thread (B1). Minting the missing
   * identity is the repair; it is idempotent and leaves the comment's body,
   * author and date untouched.
   *
   * The paraId is registered in commentsExtended AND commentsIds together: Word
   * consults both, and a paraId present in one but not the other drops the
   * comment out of the modern-comments path entirely.
   */
  /**
   * Every comment part that ALREADY exists, as a mutable element.
   *
   * Deliberately not the `commentsPart` / `extendedPart` getters: those CREATE
   * the part they cannot find, and a repair pass that invents a
   * commentsExtended part for a document that has no comments would be a side
   * effect nobody asked for.
   */
  _existingCommentPartElements() {
    const elements = [];
    for (const contentType of [CT.COMMENTS, CT.EXTENDED, CT.IDS, CT.EXTENSIBLE]) {
      const part = this._getExistingPartByType(contentType);
      if (part) elements.push(part._element);
    }
    return elements;
  }
  /**
   * A legal id for `value` that the comment parts are not already using.
   *
   * Folding first (clearing the top bit, which is what Word does to the value
   * anyway) keeps the repair DETERMINISTIC: the same document repaired twice
   * produces the same ids, so a re-run is a no-op rather than a fresh set of
   * anchors. `D2AEAE20 -> 52AEAE20`, Word-verified against the western-district
   * document.
   *
   * The collision check is not belt-and-braces. [MS-DOCX] 2.6.2.4 requires
   * `w14:paraId` to be unique within the part, and folding is exactly the
   * operation that can violate it: `D2AEAE20` and `52AEAE20` fold to the same
   * value, so a document containing both would end up with one id naming two
   * paragraphs and a `w15:paraIdParent` that no longer says which thread it
   * means.
   */
  _freeLongHexNumber(value, taken) {
    const parsed = parseInt(value, 16);
    let candidate = Number.isNaN(parsed) ? generateLongHexNumber() : toLongHexNumber(parsed);
    while (taken.has(candidate)) candidate = generateLongHexNumber();
    return candidate;
  }
  /**
   * Bring every ST_LongHexNumber in the comment parts into range.
   *
   * B5 masked the generators, which fixed every id Adeu mints and none of the
   * ids it inherits. B6 is the second kind: the western-district demo was
   * handed a comment carrying `w14:paraId="D2AEAE20"`,
   * `_adoptIntoModernComments` reused it verbatim because it was present, and
   * the reply's `w15:paraIdParent` was written to point at a value Word
   * discards on load. Every check passed on the way out - the reply IS
   * parented, `CommentThreadingError` correctly did not fire - and the thread
   * still collapsed the moment the document was opened.
   *
   * Whole-part, not just the comment being replied to: Word renumbers a PART
   * when it finds a bad id in it, so leaving one bad rsid behind in
   * comments.xml re-arms the renumbering pass that de-threads the reply.
   *
   * A no-op on a healthy document. It must stay that way: a pass that re-mints
   * unconditionally would churn every paraId on every save and invalidate every
   * `{#cell:<paraId>}` anchor the caller is holding, which is the damage it
   * exists to prevent.
   */
  _repairInheritedLongHexNumbers() {
    const elements = this._existingCommentPartElements();
    if (elements.length === 0) return;
    const remapFor = (attributes) => {
      const taken = /* @__PURE__ */ new Set();
      const broken = [];
      for (const root of elements) {
        for (const el of walkElements(root)) {
          for (const attribute of attributes) {
            const value = el.getAttribute(attribute);
            if (!value) continue;
            if (isWordReadableLongHexNumber(value)) taken.add(value.toUpperCase());
            else if (!broken.includes(value)) broken.push(value);
          }
        }
      }
      const remap = /* @__PURE__ */ new Map();
      for (const value of broken) {
        const repaired = this._freeLongHexNumber(value, taken);
        taken.add(repaired);
        remap.set(value, repaired);
      }
      return remap;
    };
    const paraRemap = remapFor(PARA_ID_ATTRIBUTES);
    const durableRemap = remapFor(DURABLE_ID_ATTRIBUTES);
    for (const root of elements) {
      for (const el of walkElements(root)) {
        for (const attribute of PARA_ID_ATTRIBUTES) {
          const repaired = paraRemap.get(el.getAttribute(attribute) ?? "");
          if (repaired) el.setAttribute(attribute, repaired);
        }
        for (const attribute of DURABLE_ID_ATTRIBUTES) {
          const repaired = durableRemap.get(el.getAttribute(attribute) ?? "");
          if (repaired) el.setAttribute(attribute, repaired);
        }
        for (const attribute of STANDALONE_ID_ATTRIBUTES) {
          const value = el.getAttribute(attribute);
          if (value && !isWordReadableLongHexNumber(value)) {
            el.setAttribute(attribute, this._freeLongHexNumber(value, /* @__PURE__ */ new Set()));
          }
        }
      }
    }
  }
  _adoptIntoModernComments(commentId) {
    if (!this._hasCommentsPart()) return null;
    let commentEl = null;
    for (const c of findAllDescendants(this.commentsPart._element, "w:comment")) {
      if (c.getAttribute("w:id") === commentId) {
        commentEl = c;
        break;
      }
    }
    if (!commentEl) return null;
    const paragraphs = findAllDescendants(commentEl, "w:p");
    if (paragraphs.length === 0) return null;
    let paraId = null;
    for (const p of paragraphs) {
      const pid = p.getAttribute("w14:paraId");
      if (pid) {
        paraId = pid;
        break;
      }
    }
    if (!paraId) {
      paraId = this._generateHexId();
      paragraphs[0].setAttribute("w14:paraId", paraId);
    }
    const hasChild = (part, attr) => {
      for (let i2 = 0; i2 < part._element.childNodes.length; i2++) {
        const child = part._element.childNodes[i2];
        if (child.nodeType === 1 && child.getAttribute(attr) === paraId) return true;
      }
      return false;
    };
    if (!hasChild(this.extendedPart, "w15:paraId")) {
      const exDoc = this.extendedPart._element.ownerDocument;
      const commentEx = exDoc.createElement("w15:commentEx");
      commentEx.setAttribute("w15:paraId", paraId);
      commentEx.setAttribute("w15:done", "0");
      this.extendedPart._element.appendChild(commentEx);
    }
    if (!hasChild(this.idsPart, "w16cid:paraId")) {
      const idsDoc = this.idsPart._element.ownerDocument;
      const commentIdEl = idsDoc.createElement("w16cid:commentId");
      commentIdEl.setAttribute("w16cid:paraId", paraId);
      commentIdEl.setAttribute("w16cid:durableId", this._generateDurableId());
      this.idsPart._element.appendChild(commentIdEl);
    }
    return paraId;
  }
  /**
   * The paraId a reply to `parentId` must point at, repairing a parent that
   * predates modern comments. Null means threading is impossible and the caller
   * must fail loudly rather than mint a top-level comment.
   *
   * The repair pass runs FIRST, because every lookup below reads paraIds and a
   * lookup that returns an id Word discards is worse than one that returns
   * nothing: `null` raises CommentThreadingError and leaves the document alone,
   * while a doomed id is reported as a successful reply and collapses the
   * thread on load (B6).
   *
   * The root lookup runs next so a reply-to-a-reply still flattens onto the
   * thread root (modern Word's model). The adoption pass then runs
   * unconditionally — it is idempotent, and it also backfills a parent that HAS
   * a w14:paraId but is missing from commentsExtended / commentsIds: Word
   * consults both, so a paraIdParent pointing at an unregistered paragraph
   * drops the reply out of its thread just as surely as a missing attribute
   * would.
   */
  resolveThreadParentParaId(parentId) {
    this._repairInheritedLongHexNumbers();
    const rootParaId = this._findThreadRootParaId(parentId);
    const adoptedParaId = this._adoptIntoModernComments(parentId);
    return rootParaId ?? adoptedParaId;
  }
  addComment(author, text, parentId = null, timestamp) {
    this._repairInheritedLongHexNumbers();
    const extPartExisted = this._getExistingPartByType(CT.EXTENDED) !== null;
    let parentParaId = null;
    if (parentId !== null && parentId !== void 0) {
      parentParaId = this.resolveThreadParentParaId(parentId);
      if (!parentParaId) {
        throw new CommentThreadingError(
          `Cannot thread a reply onto comment Com:${parentId}: the comment has no resolvable paragraph identity (w14:paraId) in word/comments.xml, so Word would render the reply as a separate top-level comment instead of a reply. Refusing to create an unthreaded comment.`
        );
      }
    }
    this._ensureCommentStyles();
    const commentId = this.nextId.toString();
    this.nextId++;
    const now = timestamp !== void 0 && timestamp !== null ? timestamp : (/* @__PURE__ */ new Date()).toISOString().replace(/\.\d{3}Z$/, "Z");
    const doc = this.commentsPart._element.ownerDocument;
    const comment = doc.createElement("w:comment");
    comment.setAttribute("w:id", commentId);
    comment.setAttribute("w:author", author);
    comment.setAttribute("w:date", now);
    const initials = this._getInitials(author);
    if (initials) comment.setAttribute("w:initials", initials);
    if (parentId && !extPartExisted) {
      comment.setAttribute("w15:p", parentId);
    }
    const paraId = this._generateHexId();
    const rsid = this._generateHexId();
    const p = doc.createElement("w:p");
    p.setAttribute("w14:paraId", paraId);
    p.setAttribute("w14:textId", "77777777");
    p.setAttribute("w:rsidR", rsid);
    p.setAttribute("w:rsidRDefault", rsid);
    p.setAttribute("w:rsidP", rsid);
    const pPr = doc.createElement("w:pPr");
    const pStyle = doc.createElement("w:pStyle");
    pStyle.setAttribute("w:val", "CommentText");
    pPr.appendChild(pStyle);
    p.appendChild(pPr);
    const rRef = doc.createElement("w:r");
    const rPrRef = doc.createElement("w:rPr");
    const rStyleRef = doc.createElement("w:rStyle");
    rStyleRef.setAttribute("w:val", "CommentReference");
    rPrRef.appendChild(rStyleRef);
    rRef.appendChild(rPrRef);
    rRef.appendChild(doc.createElement("w:annotationRef"));
    p.appendChild(rRef);
    const r = doc.createElement("w:r");
    const t = doc.createElement("w:t");
    t.textContent = text;
    r.appendChild(t);
    p.appendChild(r);
    comment.appendChild(p);
    this.commentsPart._element.appendChild(comment);
    if (this.extendedPart) {
      const exDoc = this.extendedPart._element.ownerDocument;
      const commentEx = exDoc.createElement("w15:commentEx");
      commentEx.setAttribute("w15:paraId", paraId);
      if (parentParaId) commentEx.setAttribute("w15:paraIdParent", parentParaId);
      commentEx.setAttribute("w15:done", "0");
      this.extendedPart._element.appendChild(commentEx);
    }
    if (this.idsPart) {
      const idsDoc = this.idsPart._element.ownerDocument;
      const commentIdEl = idsDoc.createElement("w16cid:commentId");
      commentIdEl.setAttribute("w16cid:paraId", paraId);
      commentIdEl.setAttribute("w16cid:durableId", this._generateDurableId());
      this.idsPart._element.appendChild(commentIdEl);
    }
    if (this.extensiblePart) {
      let durableId = null;
      for (let i2 = 0; i2 < this.idsPart._element.childNodes.length; i2++) {
        const child = this.idsPart._element.childNodes[i2];
        if (child.nodeType === 1 && child.getAttribute("w16cid:paraId") === paraId) {
          durableId = child.getAttribute("w16cid:durableId");
          break;
        }
      }
      if (durableId) {
        const cexDoc = this.extensiblePart._element.ownerDocument;
        const extEl = cexDoc.createElement("w16cex:commentExtensible");
        extEl.setAttribute("w16cex:durableId", durableId);
        extEl.setAttribute("w16cex:dateUtc", now);
        this.extensiblePart._element.appendChild(extEl);
      }
    }
    return commentId;
  }
  deleteComment(commentId) {
    if (!this.commentsPart) return;
    let commentEl = null;
    for (const c of findAllDescendants(this.commentsPart._element, "w:comment")) {
      if (c.getAttribute("w:id") === commentId) {
        commentEl = c;
        break;
      }
    }
    if (!commentEl) return;
    let paraId = null;
    for (const p of findAllDescendants(commentEl, "w:p")) {
      const pid = p.getAttribute("w14:paraId");
      if (pid) {
        paraId = pid;
        break;
      }
    }
    if (paraId) {
      const repliesToDelete = [];
      if (this.extendedPart) {
        for (let i2 = 0; i2 < this.extendedPart._element.childNodes.length; i2++) {
          const child = this.extendedPart._element.childNodes[i2];
          if (child.nodeType !== 1) continue;
          if (child.getAttribute("w15:paraIdParent") === paraId) {
            const childParaId = child.getAttribute("w15:paraId");
            if (childParaId) {
              for (const c of findAllDescendants(this.commentsPart._element, "w:comment")) {
                for (const p of findAllDescendants(c, "w:p")) {
                  if (p.getAttribute("w14:paraId") === childParaId) {
                    const cid = c.getAttribute("w:id");
                    if (cid) repliesToDelete.push(cid);
                    break;
                  }
                }
              }
            }
          }
        }
      }
      for (const repId of repliesToDelete) {
        this.deleteComment(repId);
      }
      let durableId = null;
      if (this.idsPart) {
        const toRemove = [];
        for (let i2 = 0; i2 < this.idsPart._element.childNodes.length; i2++) {
          const child = this.idsPart._element.childNodes[i2];
          if (child.nodeType === 1 && child.getAttribute("w16cid:paraId") === paraId) {
            durableId = child.getAttribute("w16cid:durableId");
            toRemove.push(child);
          }
        }
        toRemove.forEach((c) => this.idsPart._element.removeChild(c));
      }
      if (this.extendedPart) {
        const toRemove = [];
        for (let i2 = 0; i2 < this.extendedPart._element.childNodes.length; i2++) {
          const child = this.extendedPart._element.childNodes[i2];
          if (child.nodeType === 1 && child.getAttribute("w15:paraId") === paraId) {
            toRemove.push(child);
          }
        }
        toRemove.forEach((c) => this.extendedPart._element.removeChild(c));
      }
      if (durableId && this.extensiblePart) {
        const toRemove = [];
        for (let i2 = 0; i2 < this.extensiblePart._element.childNodes.length; i2++) {
          const child = this.extensiblePart._element.childNodes[i2];
          if (child.nodeType === 1 && child.getAttribute("w16cex:durableId") === durableId) {
            toRemove.push(child);
          }
        }
        toRemove.forEach((c) => this.extensiblePart._element.removeChild(c));
      }
    }
    if (commentEl.parentNode) {
      commentEl.parentNode.removeChild(commentEl);
    }
  }
};
function extract_comments_data(pkg) {
  const docObj = {
    pkg,
    part: pkg.mainDocumentPart,
    relateTo: () => {
    }
    // Mock since extraction is read-only
  };
  const mgr = new CommentsManager(docObj);
  const data = /* @__PURE__ */ Object.create(null);
  const part = pkg.parts.find((p) => p.contentType === CT.COMMENTS);
  if (!part) return data;
  const para_id_to_cid = /* @__PURE__ */ Object.create(null);
  const comments = findAllDescendants(part._element, "w:comment");
  for (const c of comments) {
    const c_id = c.getAttribute("w:id");
    if (!c_id) continue;
    const c_author = c.getAttribute("w:author") || "Unknown";
    const c_date = c.getAttribute("w:date") || "";
    let is_resolved = false;
    const val2 = c.getAttribute("w15:done");
    if (val2 === "1" || val2 === "true" || val2 === "on") is_resolved = true;
    let parent_id = c.getAttribute("w15:p") || null;
    const p_elems = findAllDescendants(c, "w:p");
    for (const p of p_elems) {
      const pid = p.getAttribute("w14:paraId");
      if (pid) para_id_to_cid[pid] = c_id;
    }
    const text_parts = [];
    for (const p of p_elems) {
      const t_elems = findAllDescendants(p, "w:t");
      for (const t of t_elems) {
        if (t.textContent) text_parts.push(t.textContent);
      }
      text_parts.push("\n");
    }
    const full_text = text_parts.join("").trim();
    data[c_id] = {
      author: c_author,
      text: full_text,
      date: c_date,
      resolved: is_resolved,
      parent_id
    };
  }
  const extPart = pkg.parts.find((p) => p.contentType === CT.EXTENDED);
  if (extPart) {
    const children = extPart._element.childNodes;
    for (let i2 = 0; i2 < children.length; i2++) {
      const child = children[i2];
      if (child.nodeType !== 1) continue;
      const para_id = child.getAttribute("w15:paraId");
      const parent_para_id = child.getAttribute("w15:paraIdParent");
      const done_val = child.getAttribute("w15:done");
      if (para_id) {
        const c_id = para_id_to_cid[para_id];
        if (c_id && data[c_id]) {
          if (parent_para_id) {
            const p_id = para_id_to_cid[parent_para_id];
            if (p_id) data[c_id].parent_id = p_id;
          }
          if (done_val === "1" || done_val === "true" || done_val === "on") {
            data[c_id].resolved = true;
          }
        }
      }
    }
  }
  return data;
}
var REPORT_ECHO_CAP = 500;
var PREVIEW_TEXT_CAP = 200;
var CRITIC_TOKENS = ["{++", "++}", "{--", "--}", "{==", "==}", "{>>", "<<}"];
function escape_critic_tokens(text) {
  if (!text || !text.includes("{") && !text.includes("}")) return text;
  for (const token of CRITIC_TOKENS) {
    if (text.includes(token)) {
      const escaped = token.startsWith("{") ? "{ " + token.slice(1) : token.slice(0, -1) + " }";
      text = text.split(token).join(escaped);
    }
  }
  return text;
}
function clamp_text(text, cap) {
  if (text.length <= cap) return text;
  return text.slice(0, Math.max(1, cap - 3)) + "...";
}
function truncate_middle(text, cap) {
  if (text === null || text === void 0 || text.length <= cap) return text;
  const head = Math.max(1, Math.floor(cap * 2 / 3));
  const tail = Math.max(1, cap - head);
  const omitted = text.length - head - tail;
  return `${text.slice(0, head)}\u2026 [${omitted.toLocaleString("en-US")} chars omitted] \u2026${text.slice(-tail)}`;
}
var SMART_QUOTE_MAP = {
  "\u201C": '"',
  // left double quotation mark
  "\u201D": '"',
  // right double quotation mark
  "\u2018": "'",
  // left single quotation mark
  "\u2019": "'"
  // right single quotation mark
};
var SMART_QUOTE_RE = /[\u201c\u201d\u2018\u2019]/g;
function normalize_smart_quotes(text) {
  if (!text) return text;
  return text.replace(SMART_QUOTE_RE, (ch) => SMART_QUOTE_MAP[ch]);
}
function has_smart_quotes(text) {
  return !!text && /[\u201c\u201d\u2018\u2019]/.test(text);
}
function restore_document_typography(doc_text, new_text) {
  if (!doc_text || !new_text) return new_text;
  if (!has_smart_quotes(doc_text)) return new_text;
  const norm_doc = normalize_smart_quotes(doc_text);
  const norm_new = normalize_smart_quotes(new_text);
  if (norm_doc === norm_new) return doc_text;
  const dmp = new import_diff_match_patch.diff_match_patch();
  const diffs = dmp.diff_main(norm_doc, norm_new);
  const out = [];
  let doc_pos = 0;
  let new_pos = 0;
  for (const [op, chunk] of diffs) {
    if (op === 0) {
      out.push(doc_text.substr(doc_pos, chunk.length));
      doc_pos += chunk.length;
      new_pos += chunk.length;
    } else if (op === -1) {
      doc_pos += chunk.length;
    } else {
      out.push(new_text.substr(new_pos, chunk.length));
      new_pos += chunk.length;
    }
  }
  return out.join("");
}
function restore_matched_typography(actual_doc_text, caller_target, new_text) {
  if (!new_text || !actual_doc_text) return new_text;
  if (!has_smart_quotes(actual_doc_text)) return new_text;
  if (has_smart_quotes(caller_target || "")) return new_text;
  return restore_document_typography(actual_doc_text, new_text);
}
var USER_PATTERN_TIMEOUT_MS = 2e3;
var RegexTimeoutError = class extends Error {
  pattern;
  constructor(pattern) {
    super(
      `Regular expression exceeded the ${USER_PATTERN_TIMEOUT_MS / 1e3}s matching time budget (catastrophic backtracking). Simplify the pattern \u2014 nested quantifiers like (a+)+ are the usual cause \u2014 or use a literal target instead.`
    );
    this.name = "RegexTimeoutError";
    this.pattern = pattern;
  }
};
function hasCatastrophicBacktrackingRisk(pattern) {
  let inCharClass = false;
  let escaped = false;
  const groupStack = [];
  for (let i2 = 0; i2 < pattern.length; i2++) {
    const char = pattern[i2];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (char === "\\") {
      escaped = true;
      continue;
    }
    if (inCharClass) {
      if (char === "]") inCharClass = false;
      continue;
    }
    if (char === "[") {
      inCharClass = true;
      continue;
    }
    if (char === "(") {
      groupStack.push({ hasInnerQuantifierOrPipe: false });
      continue;
    }
    if (char === ")") {
      if (groupStack.length > 0) {
        const top = groupStack.pop();
        const remaining = pattern.substring(i2 + 1);
        const matchQuant = remaining.match(/^(\*|\+|\{\d+\,\s*\}|\?)/);
        const nextChar = matchQuant ? matchQuant[1] : "";
        const isUnboundedQuantifier = nextChar === "*" || nextChar === "+" || /^\{\d+\,\s*\}/.test(remaining);
        if (isUnboundedQuantifier && top.hasInnerQuantifierOrPipe) {
          return true;
        }
        if (groupStack.length > 0 && (top.hasInnerQuantifierOrPipe || isUnboundedQuantifier)) {
          groupStack[groupStack.length - 1].hasInnerQuantifierOrPipe = true;
        }
      }
      continue;
    }
    if (groupStack.length > 0) {
      if (char === "|" || char === "*" || char === "+") {
        groupStack[groupStack.length - 1].hasInnerQuantifierOrPipe = true;
      } else if (/^\{\d+\,\s*\}/.test(pattern.substring(i2))) {
        groupStack[groupStack.length - 1].hasInnerQuantifierOrPipe = true;
      }
    }
  }
  return false;
}
function extractInlineRegexFlags(pattern, baseFlags = "") {
  const flagSet = new Set(baseFlags.split(""));
  const cleaned = pattern.replace(/(?<!\\)\(\?([ims]+)\)/g, (_m, f) => {
    for (const ch of f) {
      flagSet.add(ch);
    }
    return "";
  });
  return {
    pattern: cleaned,
    flags: Array.from(flagSet).join("")
  };
}
function compileRegexWithInlineFlags(pattern, baseFlags = "") {
  const { pattern: cleaned, flags } = extractInlineRegexFlags(pattern, baseFlags);
  try {
    return new RegExp(cleaned, flags);
  } catch (err2) {
    if (/(?<!\\)\(\?([ims]+):/.test(cleaned)) {
      const flagSet = new Set(flags.split(""));
      const cleaned2 = cleaned.replace(
        /(?<!\\)\(\?([ims]+):/g,
        (_m, f) => {
          for (const ch of f) {
            flagSet.add(ch);
          }
          return "(?:";
        }
      );
      return new RegExp(cleaned2, Array.from(flagSet).join(""));
    }
    throw err2;
  }
}
function userFindAllMatches(pattern, text, flags = "") {
  const { pattern: cleanedPattern, flags: mergedFlags } = extractInlineRegexFlags(
    pattern,
    flags
  );
  if (hasCatastrophicBacktrackingRisk(cleanedPattern)) {
    throw new RegexTimeoutError(pattern);
  }
  const normalized = mergedFlags.includes("g") ? mergedFlags : mergedFlags + "g";
  const re = compileRegexWithInlineFlags(cleanedPattern, normalized);
  const startTime = Date.now();
  const out = [];
  let m;
  while ((m = re.exec(text)) !== null) {
    if (Date.now() - startTime > USER_PATTERN_TIMEOUT_MS) {
      throw new RegexTimeoutError(pattern);
    }
    out.push({ start: m.index, end: m.index + m[0].length });
    if (m.index === re.lastIndex) re.lastIndex++;
  }
  return out;
}
function userSearch(pattern, text, flags = "") {
  const { pattern: cleanedPattern, flags: mergedFlags } = extractInlineRegexFlags(
    pattern,
    flags
  );
  if (hasCatastrophicBacktrackingRisk(cleanedPattern)) {
    throw new RegexTimeoutError(pattern);
  }
  const re = compileRegexWithInlineFlags(
    cleanedPattern,
    mergedFlags.replace("g", "")
  );
  const startTime = Date.now();
  const m = re.exec(text);
  if (Date.now() - startTime > USER_PATTERN_TIMEOUT_MS) {
    throw new RegexTimeoutError(pattern);
  }
  return m ? { start: m.index, end: m.index + m[0].length } : null;
}
var QN_W_P = "w:p";
var QN_W_R = "w:r";
var QN_W_T = "w:t";
var QN_W_DELTEXT = "w:delText";
var QN_W_TAB = "w:tab";
var QN_W_BR = "w:br";
var QN_W_CR = "w:cr";
var PAGE_BREAK_TOKEN = "\f";
var QN_W_RPR = "w:rPr";
var QN_W_RPRCHANGE = "w:rPrChange";
var QN_W_COMMENTREFERENCE = "w:commentReference";
var QN_W_FOOTNOTEREFERENCE = "w:footnoteReference";
var QN_W_ENDNOTEREFERENCE = "w:endnoteReference";
var QN_W_FLDCHAR = "w:fldChar";
var QN_W_FLDCHARTYPE = "w:fldCharType";
var QN_W_INSTRTEXT = "w:instrText";
var QN_W_INS = "w:ins";
var QN_W_DEL = "w:del";
var QN_W_ID = "w:id";
var QN_W_AUTHOR = "w:author";
var QN_W_DATE = "w:date";
var QN_W_COMMENTRANGESTART = "w:commentRangeStart";
var QN_W_COMMENTRANGEEND = "w:commentRangeEnd";
var QN_W_HYPERLINK = "w:hyperlink";
var QN_R_ID = "r:id";
var QN_W_FLDSIMPLE = "w:fldSimple";
var QN_W_INSTR = "w:instr";
var QN_W_BOOKMARKSTART = "w:bookmarkStart";
var QN_W_NAME = "w:name";
var QN_W_SDT2 = "w:sdt";
var QN_W_SMARTTAG = "w:smartTag";
var QN_W_SDTCONTENT2 = "w:sdtContent";
var QN_W_B = "w:b";
var QN_W_I = "w:i";
var QN_W_VAL = "w:val";
var QN_W_PPR = "w:pPr";
var QN_W_PSTYLE = "w:pStyle";
var QN_W_OUTLINELVL = "w:outlineLvl";
var QN_W_NUMPR = "w:numPr";
var QN_W_NUMID = "w:numId";
var QN_W_ILVL = "w:ilvl";
var QN_W_DRAWING = "w:drawing";
var QN_W_OBJECT = "w:object";
var QN_W_PICT = "w:pict";
var QN_WP_DOCPR = "wp:docPr";
var QN_V_IMAGEDATA = "v:imagedata";
var QN_O_TITLE = "o:title";
var QN_A_BLIP = "a:blip";
var QN_W_TXBXCONTENT = "w:txbxContent";
var QN_MC_ALTERNATECONTENT = "mc:AlternateContent";
var QN_MC_CHOICE = "mc:Choice";
var QN_MC_FALLBACK = "mc:Fallback";
function is_in_inactive_mc_fallback(el) {
  let cur = el?.parentNode ?? null;
  while (cur) {
    if (cur.nodeType === 1 && cur.tagName === QN_MC_FALLBACK) {
      const ac = cur.parentNode;
      if (ac && ac.nodeType === 1 && ac.tagName === QN_MC_ALTERNATECONTENT) {
        const active = activeAlternateContentBranch(ac);
        if (active && active !== cur) return true;
      }
    }
    cur = cur.parentNode ?? null;
  }
  return false;
}
var _FALLBACK_REV_ID_TAGS = /* @__PURE__ */ new Set([
  "w:ins",
  "w:del",
  "w:rPrChange",
  "w:pPrChange",
  "w:sectPrChange",
  "w:tblPrChange",
  "w:trPrChange",
  "w:tcPrChange"
]);
function _txbx_shape_key(tcEl, stopAt) {
  let cur = tcEl.parentNode ?? null;
  while (cur && cur !== stopAt) {
    if (cur.nodeType === 1) {
      if (cur.tagName === "v:shape") {
        const vid = cur.getAttribute("id") || "";
        if (vid) return vid;
      }
      const docPr = findChild(cur, QN_WP_DOCPR);
      if (docPr) {
        const name = docPr.getAttribute("name") || "";
        if (name) return name;
      }
    }
    cur = cur.parentNode ?? null;
  }
  return "";
}
function _normalized_txbx_signature(tcEl) {
  const clone = tcEl.cloneNode(true);
  const stripNode = (node) => {
    if (!node || node.nodeType !== 1) return;
    if (_FALLBACK_REV_ID_TAGS.has(node.tagName)) {
      node.removeAttribute("w:id");
    }
    node.removeAttribute("w14:paraId");
    node.removeAttribute("w14:textId");
    if (node.childNodes) {
      for (let i2 = 0; i2 < node.childNodes.length; i2++) {
        stripNode(node.childNodes[i2]);
      }
    }
  };
  stripNode(clone);
  return serializeXml(clone);
}
function sync_alternate_content_fallbacks(roots, nextRevIdFn) {
  for (const root of roots) {
    if (!root) continue;
    let partRoot = root;
    while (partRoot.parentNode && partRoot.parentNode.nodeType === 1) {
      partRoot = partRoot.parentNode;
    }
    let usedParaIds = null;
    const collectParaIds = () => {
      const seen = /* @__PURE__ */ new Set();
      const walk = (n) => {
        if (!n || n.nodeType !== 1) return;
        const pid = n.getAttribute("w14:paraId");
        if (pid) seen.add(pid.toUpperCase());
        if (n.childNodes) {
          for (let i2 = 0; i2 < n.childNodes.length; i2++) walk(n.childNodes[i2]);
        }
      };
      walk(partRoot);
      return seen;
    };
    const acNodes = findAllDescendants(root, QN_MC_ALTERNATECONTENT);
    for (const ac of acNodes) {
      if (is_in_inactive_mc_fallback(ac)) continue;
      const active = activeAlternateContentBranch(ac);
      if (!active || active.tagName !== QN_MC_CHOICE) continue;
      const choiceBoxes = findAllDescendants(active, QN_W_TXBXCONTENT).filter(
        (tc) => !is_in_inactive_mc_fallback(tc)
      );
      for (const fb of findChildren(ac, QN_MC_FALLBACK)) {
        const fbBoxes = findAllDescendants(fb, QN_W_TXBXCONTENT);
        if (choiceBoxes.length === 0 && fbBoxes.length === 0) continue;
        let pairs = [];
        const choiceByKey = /* @__PURE__ */ new Map();
        for (const cTc of choiceBoxes) {
          const key = _txbx_shape_key(cTc, active);
          const list = choiceByKey.get(key) ?? [];
          list.push(cTc);
          choiceByKey.set(key, list);
        }
        let matchedAllByKey = fbBoxes.length > 0;
        const usedChoice = /* @__PURE__ */ new Set();
        for (const fTc of fbBoxes) {
          const fKey = _txbx_shape_key(fTc, fb);
          const candidates = fKey ? choiceByKey.get(fKey) ?? [] : [];
          const picked = candidates.find((c) => !usedChoice.has(c)) ?? null;
          if (!picked) {
            matchedAllByKey = false;
            break;
          }
          usedChoice.add(picked);
          pairs.push([picked, fTc]);
        }
        if (!matchedAllByKey) {
          if (choiceBoxes.length === fbBoxes.length) {
            pairs = choiceBoxes.map((c, idx) => [c, fbBoxes[idx]]);
          } else {
            ac.removeChild(fb);
            continue;
          }
        }
        for (const [choiceTc, fbTc] of pairs) {
          if (_normalized_txbx_signature(choiceTc) === _normalized_txbx_signature(fbTc)) {
            continue;
          }
          if (!usedParaIds) usedParaIds = collectParaIds();
          while (fbTc.firstChild) fbTc.removeChild(fbTc.firstChild);
          const revIdMap = /* @__PURE__ */ new Map();
          const rewriteSubtree = (node) => {
            node.ownerDocument = fbTc.ownerDocument;
            if (node.nodeType === 1) {
              if (_FALLBACK_REV_ID_TAGS.has(node.tagName)) {
                const oldId = node.getAttribute("w:id");
                if (oldId !== null) {
                  let newId = revIdMap.get(oldId);
                  if (newId === void 0) {
                    newId = String(nextRevIdFn());
                    revIdMap.set(oldId, newId);
                  }
                  node.setAttribute("w:id", newId);
                }
              }
              if (node.getAttribute("w14:paraId") !== null) {
                let freshPid = generateLongHexNumber();
                while (usedParaIds.has(freshPid.toUpperCase())) {
                  freshPid = generateLongHexNumber();
                }
                usedParaIds.add(freshPid.toUpperCase());
                node.setAttribute("w14:paraId", freshPid);
                if (node.getAttribute("w14:textId") !== null) {
                  node.setAttribute("w14:textId", generateLongHexNumber());
                }
              }
            }
            if (node.childNodes) {
              for (let i2 = 0; i2 < node.childNodes.length; i2++) {
                rewriteSubtree(node.childNodes[i2]);
              }
            }
          };
          for (let i2 = 0; i2 < choiceTc.childNodes.length; i2++) {
            const cloned = choiceTc.childNodes[i2].cloneNode(true);
            rewriteSubtree(cloned);
            fbTc.appendChild(cloned);
          }
        }
      }
    }
  }
}
function* _graphic_marker_events(child) {
  const tag = child.tagName;
  if (tag === QN_W_DRAWING) {
    if (findAllDescendants(child, QN_W_TXBXCONTENT).length > 0 && findAllDescendants(child, QN_A_BLIP).length === 0) {
      return;
    }
    const doc_pr = findAllDescendants(child, QN_WP_DOCPR)[0] || null;
    let alt = "";
    let img_id = "0";
    if (doc_pr) {
      alt = doc_pr.getAttribute("descr") || doc_pr.getAttribute("title") || "";
      img_id = doc_pr.getAttribute("id") || "0";
    }
    yield { type: "image", id: img_id, date: alt };
  } else if (tag === QN_W_OBJECT) {
    const doc_pr = findAllDescendants(child, QN_WP_DOCPR)[0] || null;
    let alt = "";
    let img_id = "0";
    if (doc_pr) {
      alt = doc_pr.getAttribute("descr") || doc_pr.getAttribute("title") || "";
      img_id = doc_pr.getAttribute("id") || "0";
    }
    yield { type: "image", id: img_id, date: alt };
  } else if (tag === QN_W_PICT) {
    const imagedata = findAllDescendants(child, QN_V_IMAGEDATA)[0] || null;
    if (imagedata) {
      const alt = imagedata.getAttribute(QN_O_TITLE) || "";
      yield { type: "image", id: "vml", date: alt };
    }
  }
}
var _CUSTOM_HEADING_NAME_RE = /Heading[ ]?([1-6])(?![0-9])/;
function _resolve_package(obj) {
  let cur = obj;
  const seen = /* @__PURE__ */ new Set();
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    if (cur.package) return cur.package;
    if (cur.pkg) return cur.pkg;
    if (cur.part && (cur.part.package || cur.part.pkg)) {
      return cur.part.package || cur.part.pkg;
    }
    cur = cur._parent || cur.part || null;
  }
  return null;
}
function _get_style_cache(part) {
  const pkg = part.package || part.pkg || (part.part ? part.part.pkg : null);
  if (pkg && pkg._adeu_style_cache) {
    return pkg._adeu_style_cache;
  }
  const cache = /* @__PURE__ */ Object.create(null);
  let default_pstyle = null;
  const raw_styles = /* @__PURE__ */ Object.create(null);
  const stylesPart = pkg?.getPartByPath("word/styles.xml");
  if (!stylesPart) {
    const result2 = [cache, null];
    if (pkg) pkg._adeu_style_cache = result2;
    return result2;
  }
  const styles = findAllDescendants(stylesPart._element, "w:style");
  for (const s of styles) {
    const s_id = s.getAttribute("w:styleId");
    if (!s_id) continue;
    const s_type = s.getAttribute("w:type");
    const is_default = s.getAttribute("w:default") === "1" || s.getAttribute("w:default") === "true";
    if (s_type === "paragraph" && is_default) default_pstyle = s_id;
    const name_el = findChild(s, "w:name");
    let name = name_el ? name_el.getAttribute("w:val") : s_id;
    if (name && typeof name === "string") {
      if (name.toLowerCase().startsWith("heading")) {
        name = name.replace(/^heading/i, "Heading");
      } else if (name.toLowerCase() === "title") {
        name = "Title";
      }
    }
    const based_on_el = findChild(s, "w:basedOn");
    const based_on = based_on_el ? based_on_el.getAttribute("w:val") : null;
    let outline_lvl = null;
    let num_id = null;
    let num_ilvl = null;
    const pPr = findChild(s, "w:pPr");
    if (pPr) {
      const oLvl = findChild(pPr, "w:outlineLvl");
      if (oLvl) {
        const val2 = oLvl.getAttribute("w:val");
        if (val2 && /^\d+$/.test(val2)) outline_lvl = parseInt(val2, 10);
      }
      const numPr = findChild(pPr, "w:numPr");
      if (numPr) {
        const numId_el = findChild(numPr, "w:numId");
        if (numId_el) {
          const n_val = numId_el.getAttribute("w:val");
          if (n_val && n_val !== "0") num_id = n_val;
        }
        const ilvl_el = findChild(numPr, "w:ilvl");
        if (ilvl_el) {
          const i_val = ilvl_el.getAttribute("w:val");
          if (i_val && /^\d+$/.test(i_val)) num_ilvl = parseInt(i_val, 10);
        }
      }
    }
    let bold = null;
    const rPr = findChild(s, "w:rPr");
    if (rPr) {
      const b = findChild(rPr, "w:b");
      if (b) {
        const val2 = b.getAttribute("w:val");
        bold = val2 !== "0" && val2 !== "false" && val2 !== "off";
      }
    }
    raw_styles[s_id] = {
      name,
      based_on,
      outline_level: outline_lvl,
      bold,
      num_id,
      num_ilvl
    };
  }
  const resolve_style = (s_id, visited) => {
    if (cache[s_id]) return cache[s_id];
    if (visited.has(s_id) || !raw_styles[s_id])
      return {
        name: s_id,
        outline_level: null,
        bold: false,
        num_id: null,
        num_ilvl: null
      };
    visited.add(s_id);
    const raw = raw_styles[s_id];
    const based_on_id = raw.based_on;
    let o_lvl = raw.outline_level;
    let bold_val = raw.bold !== null ? raw.bold : false;
    let n_id = raw.num_id;
    let n_ilvl = raw.num_ilvl;
    if (based_on_id) {
      const parent = resolve_style(based_on_id, visited);
      if (o_lvl === null) o_lvl = parent.outline_level;
      if (raw.bold === null) bold_val = parent.bold;
      if (n_id === null) n_id = parent.num_id ?? null;
      if (n_ilvl === null) n_ilvl = parent.num_ilvl ?? null;
    }
    const resolved = {
      name: raw.name,
      outline_level: o_lvl,
      bold: bold_val,
      num_id: n_id,
      num_ilvl: n_ilvl
    };
    cache[s_id] = resolved;
    return resolved;
  };
  for (const s_id in raw_styles) resolve_style(s_id, /* @__PURE__ */ new Set());
  const result = [cache, default_pstyle];
  if (pkg) pkg._adeu_style_cache = result;
  return result;
}
var _EMPTY_NUMBERING_DEFS = {
  abstract_nums: /* @__PURE__ */ new Map(),
  nums: /* @__PURE__ */ new Map()
};
var _RE_LVL_PLACEHOLDER = /%([1-9])/g;
var _ROMAN_PAIRS = [
  [1e3, "M"],
  [900, "CM"],
  [500, "D"],
  [400, "CD"],
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"]
];
function _directChildren(parent, tagName) {
  const out = [];
  for (let i2 = 0; i2 < parent.childNodes.length; i2++) {
    const ch = parent.childNodes[i2];
    if (ch && ch.nodeType === 1 && ch.tagName === tagName) {
      out.push(ch);
    }
  }
  return out;
}
function _parse_level_element(lvl_el) {
  const ilvl_val = lvl_el.getAttribute("w:ilvl");
  if (ilvl_val === null || !/^-?\d+$/.test(ilvl_val)) return null;
  const ilvl = parseInt(ilvl_val, 10);
  let start = 1;
  const start_el = findChild(lvl_el, "w:start");
  if (start_el) {
    const s_val = start_el.getAttribute("w:val");
    if (s_val !== null && /^-?\d+$/.test(s_val)) start = parseInt(s_val, 10);
  }
  let num_fmt = "decimal";
  const fmt_el = findChild(lvl_el, "w:numFmt");
  if (fmt_el) {
    const f_val = fmt_el.getAttribute("w:val");
    if (f_val) num_fmt = f_val;
  }
  let lvl_text = null;
  const txt_el = findChild(lvl_el, "w:lvlText");
  if (txt_el) {
    const t_val = txt_el.getAttribute("w:val");
    if (t_val !== null) lvl_text = t_val;
  }
  let is_lgl = false;
  const lgl_el = findChild(lvl_el, "w:isLgl");
  if (lgl_el) {
    const lgl_val = lgl_el.getAttribute("w:val");
    is_lgl = lgl_val !== "0" && lgl_val !== "false" && lgl_val !== "off";
  }
  let lvl_restart = null;
  const restart_el = findChild(lvl_el, "w:lvlRestart");
  if (restart_el) {
    const r_val = restart_el.getAttribute("w:val");
    if (r_val !== null && /^-?\d+$/.test(r_val)) {
      lvl_restart = parseInt(r_val, 10);
    }
  }
  let p_style = null;
  const pstyle_el = findChild(lvl_el, "w:pStyle");
  if (pstyle_el) {
    const ps_val = pstyle_el.getAttribute("w:val");
    if (ps_val) p_style = ps_val;
  }
  return { ilvl, start, num_fmt, lvl_text, is_lgl, lvl_restart, p_style };
}
function _get_numbering_defs(part) {
  const pkg = _resolve_package(part);
  if (!pkg) return _EMPTY_NUMBERING_DEFS;
  if (pkg._adeu_numbering_defs) return pkg._adeu_numbering_defs;
  const abstract_nums = /* @__PURE__ */ new Map();
  const nums = /* @__PURE__ */ new Map();
  let numbering_root = null;
  try {
    const numberingPart = (pkg.parts || []).find(
      (p) => String(p.partname).endsWith("/numbering.xml")
    );
    if (numberingPart) numbering_root = numberingPart._element;
  } catch {
    numbering_root = null;
  }
  if (numbering_root) {
    for (const abstract of _directChildren(numbering_root, "w:abstractNum")) {
      const a_id = abstract.getAttribute("w:abstractNumId");
      if (a_id === null) continue;
      const levels = /* @__PURE__ */ new Map();
      for (const lvl_el of _directChildren(abstract, "w:lvl")) {
        const parsed = _parse_level_element(lvl_el);
        if (parsed !== null) levels.set(parsed.ilvl, parsed);
      }
      const nsl_el = findChild(abstract, "w:numStyleLink");
      const nsl = nsl_el ? nsl_el.getAttribute("w:val") : null;
      const sl_el = findChild(abstract, "w:styleLink");
      const sl = sl_el ? sl_el.getAttribute("w:val") : null;
      abstract_nums.set(a_id, { levels, num_style_link: nsl, style_link: sl });
    }
    for (const num of _directChildren(numbering_root, "w:num")) {
      const n_id = num.getAttribute("w:numId");
      const a_ref = findChild(num, "w:abstractNumId");
      if (n_id === null || !a_ref) continue;
      const a_id = a_ref.getAttribute("w:val");
      if (!a_id) continue;
      const overrides = /* @__PURE__ */ new Map();
      for (const ov_el of _directChildren(num, "w:lvlOverride")) {
        const ov_ilvl = ov_el.getAttribute("w:ilvl");
        if (ov_ilvl === null || !/^-?\d+$/.test(ov_ilvl)) continue;
        let so_val = null;
        const so_el = findChild(ov_el, "w:startOverride");
        if (so_el) {
          const raw_so = so_el.getAttribute("w:val");
          if (raw_so !== null && /^-?\d+$/.test(raw_so)) {
            so_val = parseInt(raw_so, 10);
          }
        }
        const inner_lvl_el = findChild(ov_el, "w:lvl");
        const inner_lvl = inner_lvl_el ? _parse_level_element(inner_lvl_el) : null;
        overrides.set(parseInt(ov_ilvl, 10), { start_override: so_val, lvl: inner_lvl });
      }
      nums.set(n_id, { abstract_num_id: a_id, overrides });
    }
  }
  const defs = { abstract_nums, nums };
  pkg._adeu_numbering_defs = defs;
  return defs;
}
function _resolve_abstract_num(defs, abstract_num_id, style_cache) {
  const abs_def = defs.abstract_nums.get(abstract_num_id);
  if (!abs_def) return null;
  if (abs_def.num_style_link && abs_def.levels.size === 0) {
    const target = abs_def.num_style_link;
    for (const candidate of defs.abstract_nums.values()) {
      if (candidate.style_link === target && candidate.levels.size > 0) {
        return candidate;
      }
    }
    if (style_cache) {
      const linked_style = style_cache[target];
      const linked_num_id = linked_style ? linked_style.num_id : null;
      if (linked_num_id && defs.nums.has(linked_num_id)) {
        const linked_abs = defs.nums.get(linked_num_id).abstract_num_id;
        if (linked_abs !== abstract_num_id) {
          return defs.abstract_nums.get(linked_abs) ?? abs_def;
        }
      }
    }
  }
  return abs_def;
}
function _format_ooxml_num(value, num_fmt) {
  if (num_fmt === "none") return "";
  if (num_fmt === "decimalZero") {
    return value >= 0 && value < 10 ? String(value).padStart(2, "0") : String(value);
  }
  if (num_fmt === "lowerLetter" || num_fmt === "upperLetter") {
    if (value < 1) return String(value);
    const base = num_fmt === "lowerLetter" ? 97 : 65;
    const ch = String.fromCharCode(base + (value - 1) % 26);
    return ch.repeat(Math.floor((value - 1) / 26) + 1);
  }
  if (num_fmt === "lowerRoman" || num_fmt === "upperRoman") {
    if (value < 1 || value > 3999) return String(value);
    let rem = value;
    let out = "";
    for (const [arabic, roman] of _ROMAN_PAIRS) {
      while (rem >= arabic) {
        out += roman;
        rem -= arabic;
      }
    }
    return num_fmt === "lowerRoman" ? out.toLowerCase() : out;
  }
  if (num_fmt === "ordinal") {
    const abs_v = Math.abs(value);
    const mod100 = abs_v % 100;
    let suffix = "th";
    if (mod100 < 11 || mod100 > 13) {
      const mod10 = abs_v % 10;
      if (mod10 === 1) suffix = "st";
      else if (mod10 === 2) suffix = "nd";
      else if (mod10 === 3) suffix = "rd";
    }
    return `${value}${suffix}`;
  }
  return String(value);
}
var NumberingTracker = class {
  _defs;
  _style_cache;
  resolve_numbering;
  _counters = /* @__PURE__ */ new Map();
  constructor(part, style_cache, resolve_numbering = true) {
    this._defs = _get_numbering_defs(part);
    this._style_cache = style_cache;
    this.resolve_numbering = resolve_numbering;
  }
  snapshot() {
    const copy = /* @__PURE__ */ new Map();
    for (const [k, v] of this._counters.entries()) {
      copy.set(k, new Map(v));
    }
    return copy;
  }
  restore(snap) {
    this._counters = /* @__PURE__ */ new Map();
    for (const [k, v] of snap.entries()) {
      this._counters.set(k, new Map(v));
    }
  }
  _effective_level_def(num_def, abs_def, level) {
    const ov = num_def.overrides.get(level);
    if (ov && ov.lvl) return ov.lvl;
    if (abs_def.levels.has(level)) return abs_def.levels.get(level);
    for (let lookup = level; lookup >= 0; lookup--) {
      const ov_fb = num_def.overrides.get(lookup);
      if (ov_fb && ov_fb.lvl) return ov_fb.lvl;
      if (abs_def.levels.has(lookup)) return abs_def.levels.get(lookup);
    }
    return null;
  }
  _initial_start(num_def, abs_def, level) {
    const ov = num_def.overrides.get(level);
    if (ov && ov.start_override !== null) return ov.start_override;
    const lvl_def = this._effective_level_def(num_def, abs_def, level);
    return lvl_def ? lvl_def.start : 1;
  }
  infer_ilvl(num_id, explicit_ilvl, style_id) {
    if (explicit_ilvl !== null && explicit_ilvl !== void 0) return explicit_ilvl;
    const num_def = this._defs.nums.get(num_id);
    if (!num_def) return 0;
    const abs_def = _resolve_abstract_num(this._defs, num_def.abstract_num_id, this._style_cache);
    if (!abs_def || !style_id) return 0;
    for (const [lvl_idx, ov] of num_def.overrides.entries()) {
      if (ov.lvl && ov.lvl.p_style === style_id) return lvl_idx;
    }
    for (const [lvl_idx, lvl_def] of abs_def.levels.entries()) {
      if (lvl_def.p_style === style_id) return lvl_idx;
    }
    return 0;
  }
  next_marker(num_id, ilvl, style_id, is_heading = false) {
    const eff_ilvl = this.infer_ilvl(num_id, ilvl, style_id);
    const num_def = this._defs.nums.get(num_id);
    if (!num_def) return [is_heading ? "" : "* ", eff_ilvl];
    const abs_def = _resolve_abstract_num(this._defs, num_def.abstract_num_id, this._style_cache);
    if (!abs_def) return [is_heading ? "" : "* ", eff_ilvl];
    const lvl_def = this._effective_level_def(num_def, abs_def, eff_ilvl);
    if (!lvl_def) return [is_heading ? "" : "* ", eff_ilvl];
    if (lvl_def.num_fmt === "bullet") return [is_heading ? "" : "* ", eff_ilvl];
    if (!this.resolve_numbering) return [is_heading ? "" : "1. ", eff_ilvl];
    let state = this._counters.get(num_id);
    if (!state) {
      state = /* @__PURE__ */ new Map();
      this._counters.set(num_id, state);
    }
    for (let anc = 0; anc < eff_ilvl; anc++) {
      if (!state.has(anc)) {
        state.set(anc, this._initial_start(num_def, abs_def, anc));
      }
    }
    if (!state.has(eff_ilvl)) {
      state.set(eff_ilvl, this._initial_start(num_def, abs_def, eff_ilvl));
    } else {
      state.set(eff_ilvl, state.get(eff_ilvl) + 1);
    }
    for (const deeper of Array.from(state.keys())) {
      if (deeper <= eff_ilvl) continue;
      const d_lvl = this._effective_level_def(num_def, abs_def, deeper);
      const restart_rule = d_lvl ? d_lvl.lvl_restart : null;
      if (restart_rule === null) {
        state.delete(deeper);
      } else if (restart_rule === 0) {
        continue;
      } else if (eff_ilvl <= restart_rule - 1) {
        state.delete(deeper);
      }
    }
    if (lvl_def.num_fmt === "none" && !lvl_def.lvl_text) {
      return ["", eff_ilvl];
    }
    const template = lvl_def.lvl_text !== null ? lvl_def.lvl_text : lvl_def.num_fmt === "none" ? "" : `%${eff_ilvl + 1}.`;
    const rendered = template.replace(_RE_LVL_PLACEHOLDER, (_m, g1) => {
      const idx = parseInt(g1, 10) - 1;
      const val2 = state.has(idx) ? state.get(idx) : this._initial_start(num_def, abs_def, idx);
      const idx_lvl = this._effective_level_def(num_def, abs_def, idx);
      const raw_fmt = idx_lvl ? idx_lvl.num_fmt : "decimal";
      const eff_fmt = lvl_def.is_lgl && idx < eff_ilvl && raw_fmt !== "none" ? "decimal" : raw_fmt;
      return _format_ooxml_num(val2, eff_fmt);
    }).replace(/\t/g, " ").trim();
    return [rendered ? `${rendered} ` : "", eff_ilvl];
  }
};
function _detect_heading_level_from_name(name) {
  if (!name) return null;
  const match = name.match(_CUSTOM_HEADING_NAME_RE);
  return match ? parseInt(match[1], 10) : null;
}
function paragraph_mark_is_deleted(p_element) {
  const pPr = findChild(p_element, QN_W_PPR);
  if (!pPr) return false;
  const rPr = findChild(pPr, QN_W_RPR);
  return !!rPr && !!findChild(rPr, QN_W_DEL);
}
function is_native_heading(paragraph, style_cache, default_pstyle) {
  if (!style_cache) {
    [style_cache, default_pstyle] = _get_style_cache(
      paragraph._parent.part || paragraph._parent
    );
  }
  const pPr = findChild(paragraph._element, QN_W_PPR);
  if (pPr) {
    const oLvl = findChild(pPr, QN_W_OUTLINELVL);
    if (oLvl) {
      const val2 = oLvl.getAttribute(QN_W_VAL);
      if (val2 && /^\d+$/.test(val2)) {
        const lvl = parseInt(val2, 10);
        if (lvl >= 0 && lvl <= 8) return true;
      }
    }
  }
  let style_id = default_pstyle;
  if (pPr) {
    const pStyle = findChild(pPr, QN_W_PSTYLE);
    if (pStyle) style_id = pStyle.getAttribute(QN_W_VAL) || default_pstyle;
  }
  const style_info = style_id && style_cache ? style_cache[style_id] : null;
  if (style_info && style_info.outline_level !== null && style_info.outline_level >= 0 && style_info.outline_level <= 8) {
    return true;
  }
  let style_name = style_info ? style_info.name : style_id;
  if (style_name && typeof style_name === "string" && style_name.toLowerCase().startsWith("heading")) {
    style_name = style_name.replace(/^heading/i, "Heading");
  }
  if (style_name?.startsWith("Heading")) return true;
  if (style_name === "Title") return true;
  if (style_name && style_name !== "Normal") {
    if (_detect_heading_level_from_name(style_name) !== null) return true;
  }
  return false;
}
function get_paragraph_prefix_with_canonical(paragraph, style_cache, default_pstyle, numbering_tracker, resolve_numbering = true) {
  const part = paragraph._parent ? paragraph._parent.part || paragraph._parent : null;
  if (!style_cache) {
    [style_cache, default_pstyle] = _get_style_cache(part);
  }
  const pPr = findChild(paragraph._element, QN_W_PPR);
  let style_id = default_pstyle;
  if (pPr) {
    const pStyle = findChild(pPr, QN_W_PSTYLE);
    if (pStyle) style_id = pStyle.getAttribute(QN_W_VAL) || default_pstyle;
  }
  const style_info = style_id && style_cache ? style_cache[style_id] : null;
  let style_name = style_info ? style_info.name : style_id;
  if (style_name && typeof style_name === "string" && style_name.toLowerCase().startsWith("heading")) {
    style_name = style_name.replace(/^heading/i, "Heading");
  }
  let list_num_id = null;
  let list_ilvl = null;
  let numbering_disabled = false;
  if (pPr) {
    const numPr = findChild(pPr, QN_W_NUMPR);
    if (numPr) {
      const numId = findChild(numPr, QN_W_NUMID);
      if (numId) {
        const val2 = numId.getAttribute(QN_W_VAL);
        if (val2 === "0") {
          numbering_disabled = true;
        } else if (val2) {
          list_num_id = val2;
          const ilvl = findChild(numPr, QN_W_ILVL);
          if (ilvl) {
            const valAttr = ilvl.getAttribute(QN_W_VAL);
            if (valAttr !== null && /^\d+$/.test(valAttr)) {
              list_ilvl = parseInt(valAttr, 10);
            }
          }
        }
      }
    }
  }
  if (list_num_id === null && !numbering_disabled && style_info) {
    const style_num_id = style_info.num_id;
    if (style_num_id) {
      list_num_id = style_num_id;
      if (list_ilvl === null) {
        list_ilvl = style_info.num_ilvl !== void 0 ? style_info.num_ilvl : null;
      }
    }
  }
  let heading_level = null;
  if (pPr) {
    const oLvl = findChild(pPr, QN_W_OUTLINELVL);
    if (oLvl) {
      const val2 = oLvl.getAttribute(QN_W_VAL);
      if (val2 && /^\d+$/.test(val2)) {
        const lvl = parseInt(val2, 10);
        if (lvl >= 0 && lvl <= 8) heading_level = lvl + 1;
      }
    }
  }
  if (heading_level === null && style_info && style_info.outline_level !== null && style_info.outline_level >= 0 && style_info.outline_level <= 8) {
    heading_level = style_info.outline_level + 1;
  }
  if (heading_level === null && style_name) {
    if (style_name.startsWith("Heading")) {
      const match = style_name.replace("Heading", "").trim();
      if (/^\d+$/.test(match)) heading_level = parseInt(match, 10);
    } else if (style_name === "Title") {
      heading_level = 1;
    }
  }
  if (heading_level !== null) {
    const base_h = "#".repeat(heading_level) + " ";
    if (list_num_id !== null && resolve_numbering) {
      const tracker = numbering_tracker ?? new NumberingTracker(part, style_cache, resolve_numbering);
      const [marker] = tracker.next_marker(
        list_num_id,
        list_ilvl,
        style_id,
        true
      );
      if (marker) return [base_h + marker, base_h];
    }
    return [base_h, null];
  }
  if (list_num_id !== null) {
    const tracker = numbering_tracker ?? new NumberingTracker(part, style_cache, resolve_numbering);
    const [marker, level] = tracker.next_marker(
      list_num_id,
      list_ilvl,
      style_id,
      false
    );
    const indent = "    ".repeat(level);
    if (marker === "* ") return [indent + "* ", null];
    const canonical = indent + "1. ";
    if (!marker) return [indent, canonical];
    return [indent + marker, canonical];
  }
  if (style_name && style_name !== "Normal") {
    const custom_level = _detect_heading_level_from_name(style_name);
    if (custom_level !== null) return ["#".repeat(custom_level) + " ", null];
  }
  if (!style_name || style_name === "Normal") {
    let is_inside_tc = false;
    let curr = paragraph._element;
    while (curr) {
      if (curr.tagName === "w:tc") {
        is_inside_tc = true;
        break;
      }
      curr = curr.parentNode;
    }
    if (is_inside_tc) {
      return ["", null];
    }
    const text = paragraph.text.trim();
    if (text && text.length < 100 && text === text.toUpperCase()) {
      let is_bold = false;
      if (style_info?.bold) {
        is_bold = true;
      } else {
        const runs = findAllDescendants(paragraph._element, QN_W_R);
        for (const r of runs) {
          const tList = findAllDescendants(r, QN_W_T);
          const tText = tList.map((t) => t.textContent || "").join("");
          if (tText.trim()) {
            const rPr_run = findChild(r, QN_W_RPR);
            if (rPr_run) {
              const b = findChild(rPr_run, QN_W_B);
              if (b && b.getAttribute(QN_W_VAL) !== "0" && b.getAttribute(QN_W_VAL) !== "false") {
                is_bold = true;
              }
            }
            break;
          }
        }
      }
      if (is_bold) return ["## ", null];
    }
  }
  return ["", null];
}
function get_paragraph_prefix(paragraph, style_cache, default_pstyle, numbering_tracker, resolve_numbering = true) {
  return get_paragraph_prefix_with_canonical(
    paragraph,
    style_cache,
    default_pstyle,
    numbering_tracker,
    resolve_numbering
  )[0];
}
function is_heading_paragraph(paragraph, style_cache, default_pstyle) {
  const prefix = get_paragraph_prefix(
    paragraph,
    style_cache,
    default_pstyle,
    null,
    false
  );
  if (!prefix) return false;
  return /^#+ /.test(prefix);
}
function get_run_style_markers(run, is_heading = null) {
  if (run.projTextOverride !== void 0) return ["", ""];
  let prefix = "";
  let suffix = "";
  const rPr = findChild(run._element, QN_W_RPR);
  let is_bold = false;
  let is_italic = false;
  if (rPr) {
    const b = findChild(rPr, QN_W_B);
    if (b && b.getAttribute(QN_W_VAL) !== "0" && b.getAttribute(QN_W_VAL) !== "false")
      is_bold = true;
    const i2 = findChild(rPr, QN_W_I);
    if (i2 && i2.getAttribute(QN_W_VAL) !== "0" && i2.getAttribute(QN_W_VAL) !== "false")
      is_italic = true;
  }
  if (is_heading === null) {
    const parent = run._parent;
    is_heading = parent instanceof Paragraph ? is_native_heading(parent) : false;
  }
  if (is_bold && !is_heading) {
    prefix += "**";
    suffix = "**" + suffix;
  }
  if (is_italic) {
    prefix += "_";
    suffix = "_" + suffix;
  }
  return [prefix, suffix];
}
function split_boundary_whitespace(text) {
  const core = text.trim();
  if (!core) return ["", "", text];
  const lead_len = text.length - text.trimStart().length;
  return [
    text.substring(0, lead_len),
    text.substring(lead_len, lead_len + core.length),
    text.substring(lead_len + core.length)
  ];
}
function compute_change_pair_map(states_list) {
  const groups = [];
  let current = [];
  const seen_ids = /* @__PURE__ */ new Set();
  for (const [ins_map, del_map] of states_list) {
    const ins_entries = Object.entries(ins_map);
    const del_entries = Object.entries(del_map);
    if (ins_entries.length === 0 && del_entries.length === 0) {
      if (current.length > 0) {
        groups.push(current);
        current = [];
      }
      continue;
    }
    const state_new = [];
    for (const [uid, meta] of ins_entries) {
      if (!seen_ids.has(uid)) {
        state_new.push([uid, meta && meta.author || "Unknown"]);
      }
    }
    for (const [uid, meta] of del_entries) {
      if (!seen_ids.has(uid)) {
        state_new.push([uid, meta && meta.author || "Unknown"]);
      }
    }
    for (const [uid, author] of state_new) {
      seen_ids.add(uid);
      if (current.length > 0 && current[current.length - 1][1] !== author) {
        groups.push(current);
        current = [];
      }
      current.push([uid, author]);
    }
  }
  if (current.length > 0) groups.push(current);
  const pair_map = {};
  for (const group of groups) {
    if (group.length < 2) continue;
    for (const [uid] of group) {
      pair_map[uid] = group.filter(([u]) => u !== uid).map(([u]) => `Chg:${u}`).join(", ");
    }
  }
  return pair_map;
}
function apply_formatting_to_segments(text, prefix, suffix) {
  if (!prefix && !suffix) return text;
  if (!text) return "";
  const wrap = (segment) => {
    const [lead, core, trail] = split_boundary_whitespace(segment);
    if (!core) return segment;
    return `${lead}${prefix}${core}${suffix}${trail}`;
  };
  if (!text.includes("\n")) return wrap(text);
  const parts = text.split("\n");
  return parts.map((p) => p ? wrap(p) : "").join("\n");
}
function revisionBallotMark(rElement, text) {
  let node = rElement.parentNode;
  while (node) {
    const tag = node.tagName;
    if (tag === "w:ins" || tag === "w:del") {
      return text === "\u2611" || text === "\u2612" ? "x" : " ";
    }
    node = node.parentNode;
  }
  return void 0;
}
function hasBallotRun(sdtEl) {
  const content = findChild(sdtEl, QN_W_SDTCONTENT2);
  if (!content) return false;
  for (const r of findAllDescendants(content, QN_W_R)) {
    let text = "";
    for (const t of findAllDescendants(r, QN_W_T)) text += t.textContent || "";
    if (BALLOT_GLYPHS.has(text)) return true;
  }
  return false;
}
function enclosingCheckbox(rElement, text, sdtInfos) {
  if (!sdtInfos || !BALLOT_GLYPHS.has(text)) return void 0;
  let node = rElement.parentNode;
  while (node && node.nodeType === 1) {
    if (node.tagName === QN_W_SDT2) {
      const info = sdtInfos.get(node);
      return info && info.cls === "checkbox" ? info : void 0;
    }
    node = node.parentNode;
  }
  return void 0;
}
function get_run_text(run) {
  if (run.projTextOverride !== void 0) return run.projTextOverride;
  let text = "";
  for (let i2 = 0; i2 < run._element.childNodes.length; i2++) {
    const child = run._element.childNodes[i2];
    if (child.nodeType !== 1) continue;
    if (child.tagName === QN_W_T || child.tagName === QN_W_DELTEXT) {
      const raw = child.textContent || "";
      text += raw.replace(/\t/g, " ");
    } else if (child.tagName === QN_W_TAB || child.tagName === "w:ptab") {
      text += " ";
    } else if (child.tagName === "w:noBreakHyphen") {
      text += "-";
    } else if (child.tagName === QN_W_BR) {
      text += child.getAttribute("w:type") === "page" ? PAGE_BREAK_TOKEN : "\n";
    } else if (child.tagName === QN_W_CR) {
      text += "\n";
    }
  }
  return text;
}
function* iter_block_items(parent, emit_sdt = false) {
  const parent_elm = parent._element || parent.element || parent;
  if (parent.constructor.name === "NotesPart") {
    const tag = parent.note_type === "fn" ? "w:footnote" : "w:endnote";
    const notes = findAllDescendants(parent_elm, tag);
    for (const child of notes) {
      if (child.getAttribute("w:type") === "separator" || child.getAttribute("w:type") === "continuationSeparator")
        continue;
      const note_id = child.getAttribute("w:id");
      if (note_id !== null && /^\s*[-+]?\d+\s*$/.test(note_id) && parseInt(note_id, 10) <= 0)
        continue;
      yield new FootnoteItem(child, parent, parent.note_type);
    }
    return;
  }
  yield* _iter_block_children(parent_elm, parent, emit_sdt);
}
function* _iter_block_children(parent_elm, parent, emit_sdt = false) {
  for (let i2 = 0; i2 < parent_elm.childNodes.length; i2++) {
    const child = parent_elm.childNodes[i2];
    if (child.nodeType !== 1) continue;
    if (child.tagName === QN_W_P) {
      yield new Paragraph(child, parent);
    } else if (child.tagName === "w:tbl") {
      yield new Table(child, parent);
    } else if (child.tagName === QN_W_SDT2) {
      const sdt_content = findChild(child, QN_W_SDTCONTENT2);
      if (sdt_content) {
        if (emit_sdt) {
          yield new BlockSdt(child);
        } else {
          yield* _iter_block_children(sdt_content, parent, emit_sdt);
        }
      }
    }
  }
}
function* _iter_sect_pr(doc) {
  const body = doc.element;
  function* walk(el) {
    for (let i2 = 0; i2 < el.childNodes.length; i2++) {
      const child = el.childNodes[i2];
      if (child.nodeType !== 1) continue;
      if (child.tagName === QN_W_P) {
        const pPr = findChild(child, "w:pPr");
        const sectPr = pPr && findChild(pPr, "w:sectPr");
        if (sectPr) yield sectPr;
      } else if (child.tagName === QN_W_SDT2) {
        const content = findChild(child, "w:sdtContent");
        if (content) yield* walk(content);
      }
    }
  }
  yield* walk(body);
  const bodySectPr = findChild(body, "w:sectPr");
  if (bodySectPr) yield bodySectPr;
}
function _odd_and_even_pages(doc) {
  const settings = doc.pkg.getPartByPath("word/settings.xml");
  if (!settings) return false;
  return findChild(settings._element, "w:evenAndOddHeaders") !== null;
}
function* _iter_section_parts(doc, kind) {
  const refTag = kind === "header" ? "w:headerReference" : "w:footerReference";
  const oddAndEven = _odd_and_even_pages(doc);
  for (const sectPr of _iter_sect_pr(doc)) {
    const refs = findChildren(sectPr, refTag);
    const byType = (t) => refs.find((r) => (r.getAttribute("w:type") || "default") === t);
    const resolve = (ref) => {
      if (!ref) return void 0;
      const rId = ref.getAttribute("r:id");
      if (!rId) return void 0;
      const rel = doc.part.rels.get(rId);
      if (!rel) return void 0;
      const target = rel.target.replace(/^\/?word\//, "").replace(/^\//, "");
      return doc.pkg.getPartByPath("word/" + target);
    };
    const primary = resolve(byType("default"));
    if (primary) yield primary;
    if (findChild(sectPr, "w:titlePg") !== null) {
      const first = resolve(byType("first"));
      if (first) yield first;
    }
    if (oddAndEven) {
      const even = resolve(byType("even"));
      if (even) yield even;
    }
  }
}
function* iter_textbox_contents(rootElm) {
  if (!rootElm) return;
  function* walk(el, inDel, inIns) {
    for (let i2 = 0; i2 < el.childNodes.length; i2++) {
      const child = el.childNodes[i2];
      if (child.nodeType !== 1) continue;
      const tag = child.tagName;
      if (tag === QN_MC_ALTERNATECONTENT) {
        const branch = activeAlternateContentBranch(child);
        if (branch) yield* walk(branch, inDel, inIns);
        continue;
      }
      if (tag === QN_W_TXBXCONTENT) {
        yield [child, inDel, inIns];
        yield* walk(child, inDel, inIns);
        continue;
      }
      yield* walk(
        child,
        inDel || tag === "w:del",
        inIns || tag === "w:ins"
      );
    }
  }
  yield* walk(rootElm, false, false);
}
function* iter_document_parts_with_kind(doc) {
  for (const h of _iter_section_parts(doc, "header")) {
    yield [h, "header"];
    for (const [tcEl, inDel, inIns] of iter_textbox_contents(h?._element)) {
      yield [
        new TextboxPart(tcEl, h, {
          in_deleted_anchor: inDel,
          in_inserted_anchor: inIns
        }),
        "textbox"
      ];
    }
  }
  yield [doc, "body"];
  for (const [tcEl, inDel, inIns] of iter_textbox_contents(doc.element)) {
    yield [
      new TextboxPart(tcEl, doc.part, {
        in_deleted_anchor: inDel,
        in_inserted_anchor: inIns
      }),
      "textbox"
    ];
  }
  for (const f of _iter_section_parts(doc, "footer")) {
    yield [f, "footer"];
    for (const [tcEl, inDel, inIns] of iter_textbox_contents(f?._element)) {
      yield [
        new TextboxPart(tcEl, f, {
          in_deleted_anchor: inDel,
          in_inserted_anchor: inIns
        }),
        "textbox"
      ];
    }
  }
  const fnPart = doc.pkg.getPartByPath("word/footnotes.xml");
  const enPart = doc.pkg.getPartByPath("word/endnotes.xml");
  if (fnPart) yield [new NotesPart(fnPart, "fn"), "footnotes"];
  if (enPart) yield [new NotesPart(enPart, "en"), "endnotes"];
}
function _is_page_instr(instr) {
  if (!instr) return false;
  const parts = instr.toUpperCase().trim().split(/\s+/);
  return parts.length > 0 && (parts[0] === "PAGE" || parts[0] === "NUMPAGES");
}
function _get_part(parent) {
  if (!parent) return null;
  if (parent.part) return parent.part;
  if (parent.pkg && parent.pkg.mainDocumentPart)
    return parent.pkg.mainDocumentPart;
  if (parent._parent) return _get_part(parent._parent);
  return null;
}
function* iter_paragraph_content(paragraph, sdtInfos) {
  let in_complex_field = false;
  let current_instr = "";
  let hide_result = false;
  const sdtStack = [];
  function* process_run_element(r_element) {
    let c_id = null;
    const rPr = findChild(r_element, QN_W_RPR);
    if (rPr) {
      const rPrChange = findChild(rPr, QN_W_RPRCHANGE);
      if (rPrChange) {
        c_id = rPrChange.getAttribute(QN_W_ID);
        yield {
          type: "fmt_start",
          id: c_id,
          author: rPrChange.getAttribute(QN_W_AUTHOR) || void 0,
          date: rPrChange.getAttribute(QN_W_DATE) || void 0
        };
      }
    }
    for (let i2 = 0; i2 < r_element.childNodes.length; i2++) {
      const child = r_element.childNodes[i2];
      if (child.nodeType !== 1) continue;
      const tag = child.tagName;
      if (tag === QN_W_DRAWING || tag === QN_W_OBJECT || tag === QN_W_PICT) {
        yield* _graphic_marker_events(child);
      } else if (tag === QN_MC_ALTERNATECONTENT) {
        const branch = activeAlternateContentBranch(child);
        if (branch) {
          const payload = findChild(branch, QN_W_DRAWING) || findChild(branch, QN_W_OBJECT) || findChild(branch, QN_W_PICT);
          if (payload) {
            yield* _graphic_marker_events(payload);
          }
        }
      } else if (tag === QN_W_COMMENTREFERENCE) {
        const ref_id = child.getAttribute(QN_W_ID);
        if (ref_id) yield { type: "ref", id: ref_id };
      } else if (tag === QN_W_FOOTNOTEREFERENCE) {
        const f_id = child.getAttribute(QN_W_ID);
        if (f_id) yield { type: "footnote", id: f_id };
      } else if (tag === QN_W_ENDNOTEREFERENCE) {
        const e_id = child.getAttribute(QN_W_ID);
        if (e_id) yield { type: "endnote", id: e_id };
      } else if (tag === QN_W_FLDCHAR) {
        const fld_type = child.getAttribute(QN_W_FLDCHARTYPE);
        if (fld_type === "begin") {
          in_complex_field = true;
          current_instr = "";
        } else if (fld_type === "separate") {
          if (_is_page_instr(current_instr)) hide_result = true;
          else {
            const parts = current_instr.trim().split(/\s+/);
            if (parts.length > 1 && parts[0] === "REF")
              yield { type: "xref_start", id: parts[1] };
          }
        } else if (fld_type === "end") {
          if (!hide_result) {
            const parts = current_instr.trim().split(/\s+/);
            if (parts.length > 1 && parts[0] === "REF")
              yield { type: "xref_end", id: parts[1] };
          }
          in_complex_field = false;
          current_instr = "";
          hide_result = false;
        }
      } else if (tag === QN_W_INSTRTEXT && in_complex_field && !hide_result) {
        current_instr += child.textContent || "";
      }
    }
    if (!hide_result) {
      const run = new Run(r_element, paragraph);
      if (sdtStack.length) run.sdtStack = sdtStack.slice();
      const cbInfo = enclosingCheckbox(r_element, get_run_text(run), sdtInfos);
      if (cbInfo) {
        const runText = get_run_text(run);
        run.projTextOverride = revisionBallotMark(r_element, runText) ?? checkboxMark(cbInfo);
        yield { type: "checkbox_start", info: cbInfo };
        yield run;
        yield { type: "checkbox_end", info: cbInfo };
      } else {
        yield run;
      }
    }
    if (c_id !== null) yield { type: "fmt_end", id: c_id };
  }
  function* traverse_node(node) {
    for (let i2 = 0; i2 < node.childNodes.length; i2++) {
      const child = node.childNodes[i2];
      if (child.nodeType !== 1) continue;
      const tag = child.tagName;
      if (tag === QN_W_R) yield* process_run_element(child);
      else if (tag === QN_W_INS) {
        const i_id = child.getAttribute(QN_W_ID);
        yield {
          type: "ins_start",
          id: i_id,
          author: child.getAttribute(QN_W_AUTHOR) || void 0,
          date: child.getAttribute(QN_W_DATE) || void 0
        };
        yield* traverse_node(child);
        yield { type: "ins_end", id: i_id };
      } else if (tag === QN_W_DEL) {
        const d_id = child.getAttribute(QN_W_ID);
        yield {
          type: "del_start",
          id: d_id,
          author: child.getAttribute(QN_W_AUTHOR) || void 0,
          date: child.getAttribute(QN_W_DATE) || void 0
        };
        yield* traverse_node(child);
        yield { type: "del_end", id: d_id };
      } else if (tag === QN_W_COMMENTRANGESTART)
        yield { type: "start", id: child.getAttribute(QN_W_ID) };
      else if (tag === QN_W_COMMENTRANGEEND)
        yield { type: "end", id: child.getAttribute(QN_W_ID) };
      else if (tag === QN_W_HYPERLINK) {
        const rId = child.getAttribute(QN_R_ID) || child.getAttribute("id");
        let url = "";
        const part = _get_part(paragraph._parent);
        if (rId && part) {
          const rel = part.rels.get(rId);
          if (rel && rel.isExternal) url = rel.target;
        }
        if (url) yield { type: "hyperlink_start", id: rId, date: url };
        yield* traverse_node(child);
        if (url) yield { type: "hyperlink_end", id: rId, date: url };
      } else if (tag === QN_W_FLDSIMPLE) {
        const instr = child.getAttribute(QN_W_INSTR) || "";
        const parts = instr.trim().split(/\s+/);
        const target = parts.length > 1 && parts[0] === "REF" ? parts[1] : "";
        if (target) yield { type: "xref_start", id: target };
        yield* traverse_node(child);
        if (target) yield { type: "xref_end", id: target };
      } else if (tag === QN_W_BOOKMARKSTART) {
        const b_name = child.getAttribute(QN_W_NAME);
        if (b_name && (!b_name.startsWith("_") || b_name.startsWith("_Ref")))
          yield { type: "bookmark", id: b_name };
      } else if (tag === QN_W_SDT2 || tag === QN_W_SMARTTAG || tag === QN_W_SDTCONTENT2) {
        const info = sdtInfos ? sdtInfos.get(child) : void 0;
        const pushed = !!info && tag === QN_W_SDT2;
        if (pushed) sdtStack.push(info);
        try {
          if (info && info.cls === "checkbox" && !hasBallotRun(child)) {
            yield { type: "checkbox_start", info };
            yield { type: "checkbox_mark", info };
            yield { type: "checkbox_end", info };
          } else if (!info || !isAnchored(info)) {
            yield* traverse_node(child);
          } else {
            yield { type: "sdt_start", info };
            if (!info.showingPlaceholder) {
              yield* traverse_node(child);
            }
            yield { type: "sdt_end", info };
          }
        } finally {
          if (pushed) sdtStack.pop();
        }
      }
    }
  }
  yield* traverse_node(paragraph._element);
}
var STYLE_MARKER_TEXTS = /* @__PURE__ */ new Set(["**", "__", "*", "_"]);
var ANCHOR_MARKER_RE = /\[~[^~\]]+~\]\(#[^)]+\)|(?<!!)\[(?!~)[^\]]+\]\((?!docx-image:)[^)]+\)|\{#(?!\/?cc:|cell:)[^}]+\}/g;
function isAnchorMarkerSyntax(span) {
  if (span.run !== null || span.paragraph === null) return false;
  const text = span.text;
  if (text === "[~" || text.startsWith("~](#")) return true;
  if (span.hyperlink_id && (text === "[" || text.startsWith("]("))) return true;
  return text.startsWith("{#") && !text.startsWith("{#cc:") && !text.startsWith("{#/cc:") && !text.startsWith("{#cell:");
}
function bisectLeft(arr, x2) {
  let lo = 0;
  let hi = arr.length;
  while (lo < hi) {
    const mid = lo + hi >> 1;
    if (arr[mid] < x2) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
var DocumentMapper = class _DocumentMapper {
  doc;
  clean_view;
  original_view;
  resolve_numbering;
  comments_map;
  full_text = "";
  spans = [];
  appendix_start_index = -1;
  // [start, end, kind] per projected part, in projection order. Spans carry
  // the matching index in .part_index. Together these let the engine refuse
  // or re-anchor edits at OPC part boundaries (QA 2026-07-18 C1).
  part_ranges = [];
  // Package part name per part_ranges entry ("word/header1.xml"), for
  // messages and receipts that must say WHERE an edit lands.
  part_names = [];
  _current_part_index = 0;
  // Block-level controls enclosing the block currently being walked,
  // outermost first. Inline controls are NOT tracked here: they arrive
  // per-run on Run.sdtStack, because only the run walk knows where inside a
  // paragraph they open and close. Spans concatenate the two (_spanSdtStack).
  _current_block_sdt_stack = [];
  // (start, end, SdtInfo) per control that projected any text, in projection
  // order — the control-wall twin of part_ranges. Derived from the stamped
  // spans in one post-pass (_buildControlRanges) rather than bookkept at each
  // branch: block controls, inline controls and table-cell controls open in
  // three different places, and three separate range calculations is three
  // chances to disagree about where a wall is. The spans already know.
  control_ranges = [];
  _sdt_infos = /* @__PURE__ */ new Map();
  _text_chunks = [];
  _plain_projection = null;
  constructor(doc, clean_view = false, original_view = false, resolve_numbering = true) {
    this.doc = doc;
    this.clean_view = clean_view;
    this.original_view = original_view;
    this.resolve_numbering = resolve_numbering;
    this.comments_map = extract_comments_data(doc.pkg);
    this._build_map();
  }
  _build_map() {
    let current_offset = 0;
    this.spans = [];
    this._text_chunks = [];
    this.full_text = "";
    this._plain_projection = null;
    this.part_ranges = [];
    this._current_part_index = 0;
    this._current_block_sdt_stack = [];
    this.control_ranges = [];
    this._sdt_infos = assignOrdinals(
      Array.from(iter_document_parts_with_kind(this.doc)).map(
        ([part]) => partElement(part)
      )
    );
    let part_idx = 0;
    let emitted_any_part = false;
    for (const [part, part_kind] of iter_document_parts_with_kind(this.doc)) {
      this._current_part_index = part_idx;
      this.part_names.push(String(part?.partname ?? part?.part?.partname ?? "").replace(/^\//, ""));
      const spans_mark = this.spans.length;
      const chunks_mark = this._text_chunks.length;
      const offset_mark = current_offset;
      if (emitted_any_part) {
        this._add_virtual_text("\n\n", current_offset, null);
        current_offset += 2;
      }
      const part_start = current_offset;
      const hiddenAnchor = this.clean_view && Boolean(part?.in_deleted_anchor) || this.original_view && Boolean(part?.in_inserted_anchor);
      if (!hiddenAnchor) {
        const partRef = part.part || part;
        const [partStyleCache] = _get_style_cache(partRef);
        const numberingTracker = new NumberingTracker(
          partRef,
          partStyleCache,
          this.resolve_numbering
        );
        current_offset = this._map_blocks(
          part,
          current_offset,
          false,
          numberingTracker
        );
      }
      if (current_offset === part_start) {
        this.spans.length = spans_mark;
        this._text_chunks.length = chunks_mark;
        current_offset = offset_mark;
        this.part_ranges.push([current_offset, current_offset, part_kind]);
      } else {
        emitted_any_part = true;
        this.part_ranges.push([part_start, current_offset, part_kind]);
      }
      part_idx++;
    }
    this.full_text = this._text_chunks.join("");
    this._buildControlRanges();
    this.appendix_start_index = -1;
  }
  /**
   * The controls enclosing a span being emitted right now, outermost first.
   *
   * Two sources, concatenated in nesting order. Block-level controls come
   * from this mapper's own cursor, because a block control wraps whole
   * paragraphs and only `_map_blocks` sees it open. Inline controls ride in
   * on the Run, because only the run walk knows where inside a paragraph
   * they open and close. A block control always encloses an inline one,
   * never the reverse, so plain concatenation is the correct nesting order.
   */
  _spanSdtStack(run) {
    const block = this._current_block_sdt_stack;
    const inline = run?.sdtStack ?? [];
    if (block.length === 0) return inline;
    if (inline.length === 0) return block.slice();
    return [...block, ...inline];
  }
  /**
   * Collapse the per-span stacks into one [start, end, info] per control.
   *
   * A control's range is the extent of the CONTENT it encloses, not its own
   * `{#cc:N}` anchor chrome — the anchors are already protected by the CC-1e
   * tampering gate, and gates ask about content. Controls that projected no
   * text get no range, matching part_ranges' treatment of empty parts.
   */
  _buildControlRanges() {
    const bounds = /* @__PURE__ */ new Map();
    for (const s of this.spans) {
      if (!s.sdt_stack || s.sdt_stack.length === 0) continue;
      for (const info of s.sdt_stack) {
        const cur = bounds.get(info);
        if (cur === void 0) {
          bounds.set(info, [s.start, s.end]);
        } else {
          if (s.start < cur[0]) cur[0] = s.start;
          if (s.end > cur[1]) cur[1] = s.end;
        }
      }
    }
    this.control_ranges = Array.from(bounds.entries()).map(([info, [start, end]]) => [start, end, info]).sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  }
  /** The controls whose content contains `index`, outermost first. */
  controls_at(index) {
    return this.control_ranges.filter(([start, end]) => start <= index && index < end).map(([, , info]) => info);
  }
  /**
   * Controls whose content overlaps `[start, start+length)`.
   *
   * Real text only: the caller decides what to do about zero-length ranges,
   * so an insertion point exactly on a wall reports nothing and is handled
   * by the boundary logic rather than by a lock refusal.
   */
  controls_intersecting(start, length) {
    if (length <= 0) return [];
    const end = start + length;
    return this.control_ranges.filter(([cs, ce]) => ce > start && cs < end).map(([, , info]) => info);
  }
  /** [part_index, start, end, kind] for parts that projected any text. */
  _nonempty_part_ranges() {
    const out = [];
    for (let i2 = 0; i2 < this.part_ranges.length; i2++) {
      const [s, e, k] = this.part_ranges[i2];
      if (e > s) out.push([i2, s, e, k]);
    }
    return out;
  }
  part_kind_of(part_index) {
    if (part_index >= 0 && part_index < this.part_ranges.length) {
      return this.part_ranges[part_index][2];
    }
    return null;
  }
  /** Kind of the part whose projected range contains `index`, or null. */
  part_kind_at(index) {
    for (const [, start, end, kind] of this._nonempty_part_ranges()) {
      if (start <= index && index <= end) return kind;
    }
    return null;
  }
  /** Package part name ("word/header1.xml") whose projected range contains `index`; "" when none does. Python twin. */
  part_name_at(index) {
    for (const [i2, start, end] of this._nonempty_part_ranges()) {
      if (start <= index && index <= end) return this.part_names[i2] || "";
    }
    return "";
  }
  /** `header (word/header1.xml)` for an offset outside the main story; "" in the body or nowhere. */
  part_label_at(index) {
    for (const [i2, start, end, kind] of this._nonempty_part_ranges()) {
      if (start <= index && index <= end) {
        if (kind === "body") return "";
        const name = this.part_names[i2] || "";
        return name ? `${kind} (${name})` : kind;
      }
    }
    return "";
  }
  /** The first (or last) non-empty projected line of the body: a target an agent can copy verbatim. */
  body_edge_line(last = false) {
    for (const [start, end, kind] of this.part_ranges) {
      if (kind === "body" && end > start) {
        const lines = this.full_text.substring(start, end).split("\n").map((l) => l.trim()).filter((l) => l);
        if (lines.length) return (last ? lines[lines.length - 1] : lines[0]).substring(0, 80);
      }
    }
    return "";
  }
  /**
   * When `index` falls strictly AFTER one part's text and at-or-before the
   * start of the next part's text (i.e. inside the "\n\n" separator or
   * exactly at the next part's first character), returns
   * [previous_part_index, next_part_index]. Returns null everywhere else —
   * including index == previous part's end, which is an ordinary
   * end-of-part text position, not a boundary gap.
   */
  part_boundary_at(index) {
    const ranges = this._nonempty_part_ranges();
    for (let j = 1; j < ranges.length; j++) {
      const [prev_i, , prev_end] = ranges[j - 1];
      const [next_i, next_start] = ranges[j];
      if (prev_end < index && index <= next_start) {
        return [prev_i, next_i];
      }
    }
    return null;
  }
  _map_blocks(container, offset, inCell = false, numbering_tracker) {
    let current = offset;
    const c_type = container.constructor.name;
    const part = container.part || container;
    const [style_cache, default_pstyle] = _get_style_cache(part);
    const tracker = numbering_tracker ?? new NumberingTracker(part, style_cache, this.resolve_numbering);
    let emitted_any_block = false;
    if (c_type === "NotesPart") {
      const header = container.note_type === "fn" ? "## Footnotes" : "## Endnotes";
      const sep = `---
${header}`;
      this._add_virtual_text(sep, current, null);
      current += sep.length;
      emitted_any_block = true;
    }
    let is_first_para = true;
    let previous_item = null;
    for (const item of iter_block_items(container, true)) {
      const i_type = item.constructor.name;
      const spans_mark = this.spans.length;
      const chunks_mark = this._text_chunks.length;
      const offset_mark = current;
      if (item instanceof BlockSdt) {
        if (emitted_any_block) {
          const prev_para = previous_item instanceof Paragraph ? previous_item : null;
          this._add_virtual_text("\n\n", current, prev_para);
          current += 2;
        }
        const info = this._sdt_infos.get(item.element);
        const anchored = !!info && isAnchored(info);
        const joiner = inCell ? "" : "\n";
        if (anchored) {
          const tok = `${openToken(info)}${joiner}`;
          this._add_virtual_text(tok, current, null);
          current += tok.length;
        }
        const inner_start = current;
        if (info) this._current_block_sdt_stack.push(info);
        try {
          current = this._map_blocks(
            {
              _element: findChild(item.element, "w:sdtContent"),
              part: container.part || container
            },
            current,
            inCell,
            tracker
          );
        } finally {
          if (info) this._current_block_sdt_stack.pop();
        }
        if (current === inner_start) {
          this.spans.length = spans_mark;
          this._text_chunks.length = chunks_mark;
          current = offset_mark;
        } else {
          if (anchored) {
            const tok = `${joiner}${closeToken(info)}`;
            this._add_virtual_text(tok, current, null);
            current += tok.length;
          }
          emitted_any_block = true;
        }
        is_first_para = false;
      } else if (i_type === "FootnoteItem") {
        if (emitted_any_block) {
          const prev_para = previous_item instanceof Paragraph ? previous_item : null;
          this._add_virtual_text("\n\n", current, prev_para);
          current += 2;
        }
        const block_start = current;
        current = this._map_blocks(item, current, false, tracker);
        if (current === block_start) {
          this.spans.length = spans_mark;
          this._text_chunks.length = chunks_mark;
          current = offset_mark;
        } else {
          emitted_any_block = true;
        }
      } else if (item instanceof Paragraph) {
        const num_snap = tracker.snapshot();
        if (emitted_any_block) {
          const prev_para = previous_item instanceof Paragraph ? previous_item : null;
          this._add_virtual_text("\n\n", current, prev_para);
          current += 2;
        }
        const [style_prefix, canonical_prefix] = get_paragraph_prefix_with_canonical(
          item,
          style_cache,
          default_pstyle,
          tracker,
          this.resolve_numbering
        );
        if (is_first_para && c_type === "FootnoteItem") {
          const fn_label = `[^${container.note_type}-${container.id}]: `;
          this._add_virtual_text(fn_label, current, item);
          current += fn_label.length;
        }
        if (style_prefix) {
          this._add_virtual_text(
            style_prefix,
            current,
            item,
            null,
            false,
            canonical_prefix
          );
          current += style_prefix.length;
        }
        const content_start = current;
        current = this._map_paragraph_content(
          item,
          current,
          style_cache,
          default_pstyle
        );
        if (this.clean_view && current === content_start && paragraph_mark_is_deleted(item._element)) {
          tracker.restore(num_snap);
          this.spans.length = spans_mark;
          this._text_chunks.length = chunks_mark;
          current = offset_mark;
          is_first_para = false;
          continue;
        }
        is_first_para = false;
        emitted_any_block = true;
        previous_item = item;
      } else if (item instanceof Table) {
        if (emitted_any_block) {
          const prev_para = previous_item instanceof Paragraph ? previous_item : null;
          this._add_virtual_text("\n\n", current, prev_para);
          current += 2;
        }
        const block_start = current;
        current = this._map_table(item, current, tracker);
        if (current === block_start) {
          this.spans.length = spans_mark;
          this._text_chunks.length = chunks_mark;
          current = offset_mark;
        } else {
          emitted_any_block = true;
        }
        is_first_para = false;
        previous_item = item;
      }
    }
    return current;
  }
  /**
   * The SdtInfo of the control wrapping this w:tr/w:tc, anchored or not.
   *
   * Gates ask about enclosure, which is independent of whether the control
   * projects a `{#cc:N}` token — the same distinction _spanSdtStack draws
   * for inline controls.
   */
  _wrappingControl(element) {
    const sdt = wrappingSdt(element);
    if (!sdt) return null;
    return this._sdt_infos.get(sdt) ?? null;
  }
  /** The SdtInfo of the control wrapping this w:tr/w:tc, when it anchors. */
  _anchoredWrapper(element) {
    const info = this._wrappingControl(element);
    return info && isAnchored(info) ? info : null;
  }
  _map_table(table, offset, numbering_tracker) {
    let current = offset;
    let rows_processed = 0;
    for (const row of table.rows) {
      const tr = row._element;
      const trPr = findChild(tr, "w:trPr");
      const ins = trPr ? findChild(trPr, "w:ins") : null;
      const del_node = trPr ? findChild(trPr, "w:del") : null;
      if (this.clean_view && del_node) continue;
      if (this.original_view && ins) continue;
      if (rows_processed > 0) {
        this._add_virtual_text("\n", current, null);
        current += 1;
      }
      if (ins && !this.clean_view && !this.original_view) {
        this._add_virtual_text("{++ ", current, null);
        current += 4;
      } else if (del_node && !this.clean_view && !this.original_view) {
        this._add_virtual_text("{-- ", current, null);
        current += 4;
      }
      const rowControl = this._wrappingControl(tr);
      const rowInfo = this._anchoredWrapper(tr);
      if (rowInfo) {
        const tok = openToken(rowInfo);
        this._add_virtual_text(tok, current, null);
        current += tok.length;
      }
      const seen_cells = /* @__PURE__ */ new Set();
      let cells_processed = 0;
      for (const cell of row.cells) {
        if (seen_cells.has(cell)) continue;
        seen_cells.add(cell);
        if (cells_processed > 0) {
          this._add_virtual_text(" | ", current, null);
          current += 3;
        }
        const cellControl = this._wrappingControl(cell._element);
        const cellInfo = this._anchoredWrapper(cell._element);
        if (cellInfo) {
          const tok = openToken(cellInfo);
          this._add_virtual_text(tok, current, null);
          current += tok.length;
        }
        const cell_start = current;
        const enclosing = [rowControl, cellControl].filter(
          (c) => c !== null
        );
        this._current_block_sdt_stack.push(...enclosing);
        try {
          current = this._map_blocks(cell, current, true, numbering_tracker);
        } finally {
          for (let n = 0; n < enclosing.length; n++) {
            this._current_block_sdt_stack.pop();
          }
        }
        if (cellInfo) {
          const tok = closeToken(cellInfo);
          this._add_virtual_text(tok, current, null);
          current += tok.length;
        }
        if (!this.clean_view && !this.original_view) {
          const { paraId, firstP } = resolve_cell_anchor(
            cell._element,
            current === cell_start
          );
          if (paraId && firstP) {
            const cellPara = new Paragraph(firstP, cell);
            this._add_virtual_text("", current, cellPara);
            if (cell_start < current) {
              let last_char = "";
              for (let ci = this._text_chunks.length - 1; ci >= 0; ci--) {
                const chunk = this._text_chunks[ci];
                if (chunk) {
                  last_char = chunk[chunk.length - 1];
                  break;
                }
              }
              if (last_char !== " ") {
                this._add_virtual_text(" ", current, cellPara);
                current += 1;
              }
            }
            const anchor = `{#cell:${paraId}}`;
            this._add_virtual_text(anchor, current, cellPara);
            current += anchor.length;
          }
        }
        cells_processed += 1;
      }
      if (rowInfo) {
        const tok = closeToken(rowInfo);
        this._add_virtual_text(tok, current, null);
        current += tok.length;
      }
      if (ins && !this.clean_view && !this.original_view) {
        const suffix = ` ++}{>>[Chg:${ins.getAttribute("w:id")} insert] ${ins.getAttribute("w:author") || "Unknown"}<<}`;
        this._add_virtual_text(suffix, current, null);
        current += suffix.length;
      } else if (del_node && !this.clean_view && !this.original_view) {
        const suffix = ` --}{>>[Chg:${del_node.getAttribute("w:id")} delete] ${del_node.getAttribute("w:author") || "Unknown"}<<}`;
        this._add_virtual_text(suffix, current, null);
        current += suffix.length;
      }
      rows_processed += 1;
      if (rows_processed === 1) {
        const seen_cells_first = /* @__PURE__ */ new Set();
        let num_cols = 0;
        for (const cell of row.cells) {
          if (seen_cells_first.has(cell)) continue;
          seen_cells_first.add(cell);
          num_cols += 1;
        }
        if (num_cols > 0) {
          const divider_str = Array(num_cols).fill("---").join(" | ");
          this._add_virtual_text("\n", current, null);
          current += 1;
          this._add_virtual_text(divider_str, current, null);
          current += divider_str.length;
        }
      }
    }
    return current;
  }
  _strip_markdown_formatting(text) {
    let result = text;
    result = result.replace(/^#+\s*/gm, "");
    result = result.replace(/\*\*(\w[\w\s]*\w|\w{2,})\*\*/g, "$1");
    result = result.replace(/__(\w[\w\s]*\w|\w{2,})__/g, "$1");
    result = result.replace(/(?<!\w)_(\w[\w\s]*\w|\w{2,})_(?!\w)/g, "$1");
    result = result.replace(/(?<!\w)\*(\w[\w\s]*\w|\w{2,})\*(?!\w)/g, "$1");
    return result;
  }
  _map_paragraph_content(paragraph, start_offset, style_cache, default_pstyle) {
    let current = start_offset;
    const span = {
      start: current,
      end: current,
      text: "",
      run: null,
      paragraph,
      part_index: this._current_part_index,
      sdt_stack: this._spanSdtStack()
    };
    this.spans.push(span);
    const active_ids = /* @__PURE__ */ new Set();
    const active_ins = /* @__PURE__ */ Object.create(null);
    const active_del = /* @__PURE__ */ Object.create(null);
    const active_fmt = /* @__PURE__ */ Object.create(null);
    let deferred_meta_states = [];
    let pending_meta_block = null;
    let current_wrappers = ["", ""];
    let current_style = ["", ""];
    let active_hyperlink_id = null;
    let pending_runs = [];
    const flush_pending_runs = () => {
      if (pending_runs.length === 0) return;
      const [s_tok, e_tok] = current_wrappers;
      if (s_tok) {
        this._add_virtual_text(s_tok, current, paragraph);
        current += s_tok.length;
      }
      for (const [kind, txt, r_obj, r_off, i_id, d_id, c_ids] of pending_runs) {
        if (kind === "virtual") {
          this._add_virtual_text(txt, current, paragraph, active_hyperlink_id);
        } else {
          const s = {
            start: current,
            end: current + txt.length,
            text: txt,
            run: r_obj,
            paragraph,
            ins_id: i_id || void 0,
            del_id: d_id || void 0,
            hyperlink_id: active_hyperlink_id || void 0,
            comment_ids: c_ids.length > 0 ? c_ids : void 0,
            part_index: this._current_part_index,
            run_offset: r_off,
            sdt_stack: this._spanSdtStack(r_obj)
          };
          this.spans.push(s);
          this._text_chunks.push(txt);
        }
        current += txt.length;
      }
      if (e_tok) {
        this._add_virtual_text(e_tok, current, paragraph);
        current += e_tok.length;
      }
      pending_runs = [];
    };
    const items = Array.from(iter_paragraph_content(paragraph, this._sdt_infos));
    const is_heading = is_heading_paragraph(
      paragraph,
      style_cache,
      default_pstyle
    );
    const native_heading = is_native_heading(
      paragraph,
      style_cache,
      default_pstyle
    );
    let leading_strip_active = is_heading;
    for (let i2 = 0; i2 < items.length; i2++) {
      const item = items[i2];
      if (item instanceof Run) {
        const [prefix, suffix] = get_run_style_markers(item, native_heading);
        const run_parts = [];
        const text = get_run_text(item);
        if (leading_strip_active) {
          if (text === "" || /^\s*$/.test(text)) continue;
          leading_strip_active = false;
        }
        let run_local = 0;
        const append_wrapped = (segment) => {
          const [lead, core, trail] = split_boundary_whitespace(segment);
          if (!core) {
            run_parts.push(["real", segment, item, run_local]);
            run_local += segment.length;
            return;
          }
          if (lead) {
            run_parts.push(["real", lead, item, run_local]);
            run_local += lead.length;
          }
          if (prefix) run_parts.push(["virtual", prefix, null, 0]);
          run_parts.push(["real", core, item, run_local]);
          run_local += core.length;
          if (suffix) run_parts.push(["virtual", suffix, null, 0]);
          if (trail) {
            run_parts.push(["real", trail, item, run_local]);
            run_local += trail.length;
          }
        };
        if (text.includes("\n") && (prefix || suffix)) {
          const parts = text.split("\n");
          for (let idx = 0; idx < parts.length; idx++) {
            if (idx > 0) {
              run_parts.push(["real", "\n", item, run_local]);
              run_local += 1;
            }
            if (parts[idx]) append_wrapped(parts[idx]);
          }
        } else if ((prefix || suffix) && text) {
          append_wrapped(text);
        } else if (text) {
          run_parts.push(["real", text, item, 0]);
        }
        if (this.clean_view && Object.keys(active_del).length > 0) {
        }
        if (this.original_view && Object.keys(active_ins).length > 0) {
        }
        const full_seg_text = run_parts.map((x2) => x2[1]).join("");
        const curr_ins_id = Object.keys(active_ins).pop() || null;
        const curr_del_id = Object.keys(active_del).pop() || null;
        if (full_seg_text && !(this.clean_view && curr_del_id) && !(this.original_view && curr_ins_id)) {
          const new_wrappers = this.clean_view || this.original_view ? ["", ""] : this._get_wrappers(
            curr_ins_id,
            curr_del_id,
            active_ids,
            active_fmt
          );
          const new_style = [prefix, suffix];
          if (pending_runs.length > 0 && new_wrappers[0] === current_wrappers[0] && new_wrappers[1] === current_wrappers[1]) {
            const isWs = (s) => s.length > 0 && /^\s+$/.test(s);
            let incoming = run_parts;
            if (new_style[0] === current_style[0] && new_style[1] === current_style[1] && !(current_style[0] === "" && current_style[1] === "")) {
              let k = pending_runs.length - 1;
              while (k >= 0 && pending_runs[k][0] === "real" && isWs(pending_runs[k][1]))
                k--;
              const pending_ends_with_suffix = k >= 0 && pending_runs[k][0] === "virtual" && pending_runs[k][1] === current_style[1];
              let m = 0;
              while (m < run_parts.length && run_parts[m][0] === "real" && isWs(run_parts[m][1]))
                m++;
              const incoming_starts_with_prefix = m < run_parts.length && run_parts[m][0] === "virtual" && run_parts[m][1] === new_style[0];
              if (pending_ends_with_suffix && incoming_starts_with_prefix) {
                pending_runs.splice(k, 1);
                incoming = run_parts.slice(0, m).concat(run_parts.slice(m + 1));
              }
            }
            const curr_comment_ids = Array.from(active_ids);
            for (const [kind, txt, r_obj, r_off] of incoming) {
              pending_runs.push([
                kind,
                txt,
                r_obj,
                r_off,
                curr_ins_id,
                curr_del_id,
                curr_comment_ids
              ]);
            }
            current_style = new_style;
          } else {
            flush_pending_runs();
            current_wrappers = new_wrappers;
            current_style = new_style;
            const curr_comment_ids = Array.from(active_ids);
            for (const [kind, txt, r_obj, r_off] of run_parts) {
              pending_runs.push([
                kind,
                txt,
                r_obj,
                r_off,
                curr_ins_id,
                curr_del_id,
                curr_comment_ids
              ]);
            }
          }
        }
        if (full_seg_text && !this.clean_view && !this.original_view) {
          const has_meta = Object.keys(active_ins).length > 0 || Object.keys(active_del).length > 0 || active_ids.size > 0 || Object.keys(active_fmt).length > 0;
          if (has_meta) {
            deferred_meta_states.push([
              { ...active_ins },
              { ...active_del },
              new Set(active_ids),
              { ...active_fmt }
            ]);
          }
          let should_defer = false;
          const has_any_meta = curr_ins_id !== null || curr_del_id !== null || Object.keys(active_fmt).length > 0 || active_ids.size > 0;
          if (has_any_meta) {
            let j = i2 + 1;
            let next_has_meta = false;
            let temp_ins_count = Object.keys(active_ins).length;
            let temp_del_count = Object.keys(active_del).length;
            let temp_fmt_count = Object.keys(active_fmt).length;
            const temp_comment_ids = new Set(active_ids);
            while (j < items.length) {
              const next_item = items[j];
              if (next_item instanceof Run) {
                if (!get_run_text(next_item)) {
                  j++;
                  continue;
                }
                if (temp_ins_count > 0 || temp_del_count > 0 || temp_fmt_count > 0 || temp_comment_ids.size > 0) {
                  next_has_meta = true;
                }
                break;
              } else {
                const ev = next_item;
                if (ev.type === "ins_start") temp_ins_count++;
                else if (ev.type === "ins_end")
                  temp_ins_count = Math.max(0, temp_ins_count - 1);
                else if (ev.type === "del_start") temp_del_count++;
                else if (ev.type === "del_end")
                  temp_del_count = Math.max(0, temp_del_count - 1);
                else if (ev.type === "fmt_start") temp_fmt_count++;
                else if (ev.type === "fmt_end")
                  temp_fmt_count = Math.max(0, temp_fmt_count - 1);
                else if (ev.type === "start") temp_comment_ids.add(ev.id);
                else if (ev.type === "end") temp_comment_ids.delete(ev.id);
              }
              j++;
            }
            if (next_has_meta) should_defer = true;
          }
          if (!should_defer && deferred_meta_states.length > 0) {
            const meta_block = this._build_merged_meta_block(deferred_meta_states);
            if (meta_block) {
              if (nextClosesCheckbox(items, i2)) {
                pending_meta_block = meta_block;
              } else {
                flush_pending_runs();
                current_wrappers = ["", ""];
                current_style = ["", ""];
                const full_meta = `{>>${meta_block}<<}`;
                this._add_virtual_text(full_meta, current, paragraph);
                current += full_meta.length;
              }
            }
            deferred_meta_states = [];
          }
        }
      } else if (isSdtEvent(item)) {
        leading_strip_active = false;
        const info = item.info;
        if (CHECKBOX_CHROME_EVENTS.includes(item.type)) {
          if (this.clean_view && Object.keys(active_del).length > 0) continue;
          const chrome = item.type === "checkbox_start" ? CHECKBOX_OPEN : item.type === "checkbox_end" ? CHECKBOX_CLOSE : (
            // Fallback only; normally the mark is a real run-backed span
            // emitted through the Run branch (spec §4).
            checkboxMark(info)
          );
          const new_wrappers = this.clean_view || this.original_view ? ["", ""] : (
            // Derived exactly as the Run branch derives it (last id wins),
            // so chrome and mark always land in the same wrapper group.
            this._get_wrappers(
              Object.keys(active_ins).pop() || null,
              Object.keys(active_del).pop() || null,
              active_ids,
              active_fmt
            )
          );
          if (pending_runs.length > 0 && (new_wrappers[0] !== current_wrappers[0] || new_wrappers[1] !== current_wrappers[1])) {
            flush_pending_runs();
          }
          if (pending_runs.length === 0) current_wrappers = new_wrappers;
          pending_runs.push(["virtual", chrome, null, 0, null, null, []]);
          current_style = ["", ""];
          if (item.type === "checkbox_end" && pending_meta_block) {
            flush_pending_runs();
            current_wrappers = ["", ""];
            const full_meta = `{>>${pending_meta_block}<<}`;
            this._add_virtual_text(full_meta, current, paragraph);
            current += full_meta.length;
            pending_meta_block = null;
          }
          continue;
        }
        flush_pending_runs();
        current_wrappers = ["", ""];
        current_style = ["", ""];
        let txt;
        if (item.type === "sdt_start") {
          txt = openToken(info);
          if (!this.clean_view && info.showingPlaceholder && info.placeholderText) {
            txt += `{>>placeholder: ${info.placeholderText}<<}`;
          }
        } else {
          txt = closeToken(info);
        }
        this._add_virtual_text(txt, current, paragraph);
        current += txt.length;
      } else {
        const ev = item;
        leading_strip_active = false;
        flush_pending_runs();
        current_wrappers = ["", ""];
        current_style = ["", ""];
        if (ev.type === "start") active_ids.add(ev.id);
        else if (ev.type === "end") active_ids.delete(ev.id);
        else if (ev.type === "ins_start") active_ins[ev.id] = ev;
        else if (ev.type === "ins_end") delete active_ins[ev.id];
        else if (ev.type === "del_start") active_del[ev.id] = ev;
        else if (ev.type === "del_end") delete active_del[ev.id];
        else if (ev.type === "fmt_start") active_fmt[ev.id] = ev;
        else if (ev.type === "fmt_end") delete active_fmt[ev.id];
        else if (ev.type === "image") {
          const hidden = this.clean_view && Object.keys(active_del).length > 0 || this.original_view && Object.keys(active_ins).length > 0;
          if (!hidden) {
            const alt = (ev.date || "image").replace(/\]/g, ")").replace(/\n/g, " ");
            const txt = `![${alt}](docx-image:${ev.id})`;
            this._add_virtual_text(txt, current, paragraph, null, true);
            current += txt.length;
          }
        } else if (ev.type === "footnote" || ev.type === "endnote") {
          flush_pending_runs();
          current_wrappers = ["", ""];
          current_style = ["", ""];
          const prefix_str = ev.type === "footnote" ? "fn" : "en";
          const txt = `[^${prefix_str}-${ev.id}]`;
          this._add_virtual_text(txt, current, paragraph);
          current += txt.length;
        } else if (ev.type === "hyperlink_start") {
          flush_pending_runs();
          current_wrappers = ["", ""];
          current_style = ["", ""];
          this._add_virtual_text("[", current, paragraph, ev.id);
          current += 1;
          active_hyperlink_id = ev.id;
        } else if (ev.type === "hyperlink_end") {
          flush_pending_runs();
          current_wrappers = ["", ""];
          current_style = ["", ""];
          const txt = `](${ev.date})`;
          this._add_virtual_text(txt, current, paragraph, ev.id);
          current += txt.length;
          active_hyperlink_id = null;
        } else if (ev.type === "xref_start") {
          flush_pending_runs();
          current_wrappers = ["", ""];
          current_style = ["", ""];
          this._add_virtual_text("[~", current, paragraph);
          current += 2;
        } else if (ev.type === "xref_end") {
          flush_pending_runs();
          current_wrappers = ["", ""];
          current_style = ["", ""];
          const txt = `~](#${ev.id})`;
          this._add_virtual_text(txt, current, paragraph);
          current += txt.length;
        } else if (ev.type === "bookmark") {
          flush_pending_runs();
          current_wrappers = ["", ""];
          current_style = ["", ""];
          const txt = `{#${ev.id}}`;
          this._add_virtual_text(txt, current, paragraph);
          current += txt.length;
        }
      }
    }
    flush_pending_runs();
    if (deferred_meta_states.length > 0) {
      const meta_block = this._build_merged_meta_block(deferred_meta_states);
      if (meta_block) {
        const full_meta = `{>>${meta_block}<<}`;
        this._add_virtual_text(full_meta, current, paragraph);
        current += full_meta.length;
      }
    }
    return current;
  }
  _get_wrappers(ins_id, del_id, active_ids, active_fmt) {
    if (del_id) return ["{--", "--}"];
    if (ins_id) return ["{++", "++}"];
    if (active_ids.size > 0 || Object.keys(active_fmt).length > 0)
      return ["{==", "==}"];
    return ["", ""];
  }
  _build_merged_meta_block(states_list) {
    const change_lines = [];
    const comment_lines = [];
    const seen_sigs = /* @__PURE__ */ new Set();
    const pair_map = compute_change_pair_map(states_list);
    const pairSuffix = (uid) => pair_map[uid] ? ` (pairs with ${pair_map[uid]})` : "";
    for (const [ins_map, del_map, comments_set, fmt_map] of states_list) {
      for (const [uid, meta] of Object.entries(
        ins_map
      )) {
        const sig = `Chg:${uid}`;
        if (!seen_sigs.has(sig)) {
          const auth = meta.author || "Unknown";
          change_lines.push(`[${sig} insert] ${auth}${pairSuffix(uid)}`);
          seen_sigs.add(sig);
        }
      }
      for (const [uid, meta] of Object.entries(
        del_map
      )) {
        const sig = `Chg:${uid}`;
        if (!seen_sigs.has(sig)) {
          const auth = meta.author || "Unknown";
          change_lines.push(`[${sig} delete] ${auth}${pairSuffix(uid)}`);
          seen_sigs.add(sig);
        }
      }
      for (const [uid, meta] of Object.entries(
        fmt_map
      )) {
        const sig = `Chg:${uid}`;
        if (!seen_sigs.has(sig)) {
          const auth = meta.author || "Unknown";
          change_lines.push(`[${sig} format] ${auth}`);
          seen_sigs.add(sig);
        }
      }
      const sorted_ids = Array.from(comments_set).sort();
      for (const c_id of sorted_ids) {
        if (!this.comments_map[c_id]) continue;
        const sig = `Com:${c_id}`;
        if (!seen_sigs.has(sig)) {
          const data = this.comments_map[c_id];
          let header = `[${sig}] ${data.author}`;
          if (data.date) header += ` @ ${data.date}`;
          if (data.resolved) header += `(RESOLVED)`;
          comment_lines.push(`${header}: ${escape_critic_tokens(data.text)}`);
          seen_sigs.add(sig);
        }
      }
    }
    return [...change_lines, ...comment_lines].join("\n");
  }
  _add_virtual_text(text, offset, context_paragraph, hyperlink_id = null, is_image_marker = false, canonical_prefix = null) {
    const span = {
      start: offset,
      end: offset + text.length,
      text,
      run: null,
      paragraph: context_paragraph,
      hyperlink_id: hyperlink_id || void 0,
      part_index: this._current_part_index,
      is_image_marker: is_image_marker || void 0,
      sdt_stack: this._spanSdtStack(),
      canonical_prefix: canonical_prefix || void 0
    };
    this.spans.push(span);
    this._text_chunks.push(text);
  }
  _replace_smart_quotes(text) {
    return text.replace(/“/g, '"').replace(/”/g, '"').replace(/‘/g, "'").replace(/’/g, "'");
  }
  _make_fuzzy_regex(target_text) {
    target_text = this._strip_markdown_formatting(target_text);
    target_text = this._replace_smart_quotes(target_text);
    const parts = [];
    const token_pattern = /(\[_+\])|(\s+)|(['"])|([.,;:\/\-\[\](){}+=$?*!|#^<>\\%&@~`_])/g;
    let last_idx = 0;
    let match;
    const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    while ((match = token_pattern.exec(target_text)) !== null) {
      const literal = target_text.substring(last_idx, match.index);
      if (literal) parts.push(escapeRegExp(literal));
      const g_placeholder = match[1];
      const g_space = match[2];
      const g_quote = match[3];
      const g_punct = match[4];
      if (g_placeholder) {
        parts.push("\\[_+\\]");
      } else if (g_space) {
        parts.push("(?:\\*\\*|__|\\*|_)?");
        parts.push("\\s+");
        parts.push("(?:\\*\\*|__|\\*|_)?");
      } else if (g_quote) {
        if (g_quote === "'") parts.push("[\u2018\u2019']");
        else parts.push('["\u201C\u201D]');
      } else if (g_punct) {
        parts.push("(?:\\*\\*|__|\\*|_)?");
        parts.push(escapeRegExp(g_punct));
        parts.push("(?:\\*\\*|__|\\*|_)?");
      }
      last_idx = token_pattern.lastIndex;
    }
    const remaining = target_text.substring(last_idx);
    if (remaining) parts.push(escapeRegExp(remaining));
    return parts.join("");
  }
  /**
   * Returns [plain_text, offset_map] where plain_text is full_text with the
   * VIRTUAL markdown style delimiters (bold/italic markers emitted around
   * formatted runs) removed, and offset_map[i] is the full_text index of
   * plain_text[i].
   *
   * Formatting run boundaries can fall mid-word (e.g. a paragraph projected
   * as "**Al**pha"), where neither exact matching nor the whitespace-anchored
   * fuzzy regex can find the plain target "Alpha". Matching against this
   * projection and mapping the span back to full_text closes that gap (QA H2).
   *
   * The syntax of hyperlinks, cross-references and bookmark anchors is dropped
   * too (their visible text stays), so an anchor copied from the document as
   * prose resolves across `[**x**](mailto:x)` or `[~2.1~](#_Ref1)`. The engine
   * re-injects the markers into the caller's replacement
   * (RedlineEngine._reinject_anchor_markers).
   *
   * Built lazily and invalidated by _build_map(): most batches never need it.
   */
  _get_plain_projection() {
    if (this._plain_projection === null) {
      const chunks = [];
      const offsets = [];
      for (const s of this.spans) {
        if (s.run === null && s.paragraph !== null && STYLE_MARKER_TEXTS.has(s.text)) {
          continue;
        }
        if (isAnchorMarkerSyntax(s)) continue;
        chunks.push(s.text);
        for (let k = s.start; k < s.end; k++) offsets.push(k);
      }
      this._plain_projection = [chunks.join(""), offsets];
    }
    return this._plain_projection;
  }
  /**
   * Matches a markdown-stripped target against the plain projection and maps
   * each hit back to a [start, length] span in full_text. Interior style
   * markers end up inside the returned span (so "Alpha" over "**Al**pha"
   * resolves to the "Al**pha" range); markers just outside the matched
   * characters are excluded.
   */
  _find_plain_projection_matches(target_text) {
    const [plain_text, offsets] = this._get_plain_projection();
    if (plain_text.length === this.full_text.length) {
      return [];
    }
    const norm_target = this._replace_smart_quotes(
      this._strip_markdown_formatting(target_text)
    );
    if (!norm_target) return [];
    const norm_plain = this._replace_smart_quotes(plain_text);
    const results = [];
    let from = 0;
    while (true) {
      const p_start = norm_plain.indexOf(norm_target, from);
      if (p_start === -1) break;
      const p_end = p_start + norm_target.length;
      const [raw_start, raw_end] = this._widen_to_anchor_markers(
        offsets[p_start],
        offsets[p_end - 1] + 1
      );
      results.push([raw_start, raw_end - raw_start]);
      from = p_end;
    }
    return results;
  }
  static _CALLER_CLAUSE_PREFIX_RE = /^([ \t]*(?:#+\s+)?(?:(?:§|Article|ARTICLE|Part|PART|Clause|CLAUSE|Section|SECTION|ust\.|pkt)\s+)?(?:\([a-zA-Z0-9]+\)|[0-9IVXLCDMa-zA-Z]+(?:\.[0-9a-zA-Z]+)*[.)]?)\s+)([\s\S]+)$/;
  _find_list_prefix_matches(target_text) {
    if (!target_text) return [];
    const norm_full = this._replace_smart_quotes(this.full_text);
    const parsed_clause = _DocumentMapper._CALLER_CLAUSE_PREFIX_RE.exec(target_text);
    const target_is_heading = target_text.trimStart().startsWith("#");
    const results = [];
    for (const s of this.spans) {
      if (s.run !== null || !s.canonical_prefix) continue;
      const span_is_heading = s.canonical_prefix.trimStart().startsWith("#");
      if (target_is_heading !== span_is_heading) continue;
      let caller_body = null;
      if (target_text.startsWith(s.canonical_prefix)) {
        caller_body = target_text.slice(s.canonical_prefix.length);
      } else if (parsed_clause !== null) {
        caller_body = parsed_clause[2];
      }
      if (!caller_body) continue;
      const norm_body = this._replace_smart_quotes(caller_body);
      const end_pos = s.end + norm_body.length;
      if (end_pos <= norm_full.length && norm_full.slice(s.end, end_pos) === norm_body) {
        const total_len = s.end - s.start + caller_body.length;
        if (!this.range_is_virtual_only(s.start, total_len)) {
          results.push([s.start, total_len]);
        }
      }
    }
    return results;
  }
  /** Extends [start, end) over any ANCHOR_MARKER_RE marker it cuts into, so
   * a link or cross-reference is never split in half. */
  _widen_to_anchor_markers(start, end) {
    const window_start = this.full_text.lastIndexOf("\n", start - 1) + 1;
    let window_end = this.full_text.indexOf("\n", end);
    if (window_end === -1) window_end = this.full_text.length;
    const window = this.full_text.substring(window_start, window_end);
    for (const m of window.matchAll(ANCHOR_MARKER_RE)) {
      const m_start = window_start + m.index;
      const m_end = m_start + m[0].length;
      if (m_start < end && m_end > start) {
        start = Math.min(start, m_start);
        end = Math.max(end, m_end);
      }
    }
    return [start, end];
  }
  /**
   * Plain (marker-free) text of full_text[start, start+length), plus each
   * ANCHOR_MARKER_RE marker in that range as [marker_text, a, b]: the
   * plain-text range [a, b) holding its visible text (a === b for a
   * bookmark). Python twin: anchor_markers_in_range.
   */
  anchor_markers_in_range(start, length) {
    const [plain_text, offsets] = this._get_plain_projection();
    const end = start + length;
    const i0 = bisectLeft(offsets, start);
    const i1 = bisectLeft(offsets, end);
    const local = offsets.slice(i0, i1);
    const markers = [];
    const slice = this.full_text.substring(start, end);
    for (const m of slice.matchAll(ANCHOR_MARKER_RE)) {
      const m_start = start + m.index;
      markers.push([
        m[0],
        bisectLeft(local, m_start),
        bisectLeft(local, m_start + m[0].length)
      ]);
    }
    return [plain_text.substring(i0, i1), markers];
  }
  /**
   * True when no run-backed span overlaps [start, start+length): the range
   * covers only virtual projection text — meta bubbles (change/comment
   * headers, timestamps), style markers, list prefixes. Such text does not
   * exist in the document, so it can neither satisfy a match nor count
   * toward ambiguity (QA 2026-07-19 ADEU-QA-002 C): an edit targeting "4"
   * used to be rejected as "appears 8 times" because a comment bubble's
   * timestamp matched.
   *
   * Anchor tokens ({#Bookmark}, {#cell:paraId}) are the exception: they are
   * deliberate virtual TARGETING surfaces (empty-cell writes, bookmark
   * anchors) and must stay matchable.
   */
  range_is_virtual_only(start, length) {
    const end = start + length;
    const overlapping = this.spans.filter(
      (s) => s.end > start && s.start < end
    );
    if (overlapping.some((s) => s.run !== null)) return false;
    return !overlapping.some(
      (s) => s.run === null && s.text.startsWith("{#")
    );
  }
  /** Filters find_all_match_indices output down to matches that touch at
   * least one run-backed span. See range_is_virtual_only. */
  drop_virtual_only_matches(matches) {
    return matches.filter(
      ([start, length]) => !this.range_is_virtual_only(start, length)
    );
  }
  find_match_index(target_text, is_regex = false) {
    if (is_regex) {
      try {
        const match = userSearch(target_text, this.full_text);
        if (match && !this.range_is_virtual_only(match.start, match.end - match.start)) {
          return [match.start, match.end - match.start];
        }
      } catch (e) {
        if (e instanceof RegexTimeoutError) throw e;
      }
      return [-1, 0];
    }
    let from = 0;
    while (true) {
      const idx = this.full_text.indexOf(target_text, from);
      if (idx === -1) break;
      if (!this.range_is_virtual_only(idx, target_text.length)) {
        return [idx, target_text.length];
      }
      from = idx + 1;
    }
    const norm_full = this._replace_smart_quotes(this.full_text);
    const norm_target = this._replace_smart_quotes(target_text);
    let start_idx = norm_full.indexOf(norm_target);
    if (start_idx !== -1) return [start_idx, target_text.length];
    const stripped_target = this._strip_markdown_formatting(target_text);
    if (this.full_text.includes(stripped_target)) {
      start_idx = this.full_text.indexOf(stripped_target);
      return [start_idx, stripped_target.length];
    }
    const plain_first = this._find_plain_projection_matches(target_text);
    if (plain_first.length > 0) return plain_first[0];
    try {
      const pattern = new RegExp(this._make_fuzzy_regex(target_text), "g");
      for (const match of this.full_text.matchAll(pattern)) {
        if (!this.range_is_virtual_only(match.index, match[0].length)) {
          return [match.index, match[0].length];
        }
      }
    } catch (e) {
    }
    const prefix_first = this._find_list_prefix_matches(target_text);
    if (prefix_first.length > 0) return prefix_first[0];
    return [-1, 0];
  }
  find_all_match_indices(target_text, is_regex = false) {
    if (!target_text) return [];
    if (is_regex) {
      try {
        const matches2 = userFindAllMatches(target_text, this.full_text);
        if (matches2.length > 0) return matches2.map((m) => [m.start, m.end - m.start]);
      } catch (e) {
        if (e instanceof RegexTimeoutError) throw e;
      }
      return [];
    }
    const findAllLiteral = (haystack, needle) => {
      const out = [];
      if (!needle) return out;
      let from = 0;
      while (true) {
        const idx = haystack.indexOf(needle, from);
        if (idx === -1) break;
        out.push([idx, needle.length]);
        from = idx + needle.length;
      }
      return out;
    };
    let matches = findAllLiteral(this.full_text, target_text);
    if (matches.length > 0) return matches;
    const norm_full = this._replace_smart_quotes(this.full_text);
    const norm_target = this._replace_smart_quotes(target_text);
    matches = findAllLiteral(norm_full, norm_target);
    if (matches.length > 0) return matches;
    const stripped_target = this._strip_markdown_formatting(target_text);
    matches = findAllLiteral(this.full_text, stripped_target);
    if (matches.length > 0) return matches;
    const plain_matches = this._find_plain_projection_matches(target_text);
    if (plain_matches.length > 0) return plain_matches;
    try {
      const pattern = new RegExp(this._make_fuzzy_regex(target_text), "g");
      const fuzzy = [...this.full_text.matchAll(pattern)];
      if (fuzzy.length > 0) return fuzzy.map((m) => [m.index, m[0].length]);
    } catch (e) {
    }
    const prefix_matches = this._find_list_prefix_matches(target_text);
    if (prefix_matches.length > 0) return prefix_matches;
    return [];
  }
  find_target_runs(target_text) {
    const [start_idx, length] = this.find_match_index(target_text);
    if (start_idx === -1) return [];
    return this._resolve_runs_at_range(start_idx, start_idx + length);
  }
  find_target_runs_by_index(start_index, length, rebuild_map = true) {
    return this._resolve_runs_at_range(
      start_index,
      start_index + length,
      rebuild_map
    );
  }
  get_virtual_spans_in_range(start_index, length) {
    const end_index = start_index + length;
    return this.spans.filter(
      (s) => s.run === null && s.text === "\n\n" && s.start >= start_index && s.end <= end_index
    );
  }
  _resolve_runs_at_range(start_idx, end_idx, rebuild_map = true) {
    const affected_spans = this.spans.filter(
      (s) => s.end > start_idx && s.start < end_idx
    );
    if (affected_spans.length === 0) return [];
    const real_spans = affected_spans.filter((s) => s.run !== null);
    if (real_spans.length === 0) return [];
    const working_runs = [];
    for (const s of real_spans) {
      if (!working_runs.some((r) => r === s.run)) {
        working_runs.push(s.run);
      }
    }
    let dom_modified = false;
    const first_real_span = real_spans[0];
    let start_split_adjustment = 0;
    const local_start = Math.max(start_idx, first_real_span.start) - first_real_span.start + (first_real_span.run_offset || 0);
    if (local_start > 0) {
      const split_source = working_runs[0];
      const [, right_run] = this._split_run_at_index(
        split_source,
        local_start
      );
      for (let w = 0; w < working_runs.length; w++) {
        if (working_runs[w] === split_source) working_runs[w] = right_run;
      }
      dom_modified = true;
      start_split_adjustment = local_start;
    }
    const last_real_span = real_spans[real_spans.length - 1];
    const is_same_run = first_real_span.run === last_real_span.run;
    const run_to_split = working_runs[working_runs.length - 1];
    const overlap_end = Math.min(last_real_span.end, end_idx);
    let local_end = overlap_end - last_real_span.start + (last_real_span.run_offset || 0);
    if (is_same_run && start_split_adjustment > 0) {
      local_end -= start_split_adjustment;
    }
    const run_text = get_run_text(run_to_split);
    if (local_end > 0 && local_end < run_text.length) {
      const [left_run] = this._split_run_at_index(run_to_split, local_end);
      working_runs[working_runs.length - 1] = left_run;
      dom_modified = true;
    }
    if (dom_modified && rebuild_map) {
      this._build_map();
    }
    return working_runs;
  }
  get_insertion_anchor(index, rebuild_map = true) {
    const preceding = this.spans.filter((s) => s.end === index);
    if (preceding.length > 0) {
      for (let i2 = preceding.length - 1; i2 >= 0; i2--) {
        if (preceding[i2].run) return [preceding[i2].run, preceding[i2].paragraph];
      }
      for (let i2 = preceding.length - 1; i2 >= 0; i2--) {
        const para = preceding[i2].paragraph;
        if (para) {
          for (let j = this.spans.length - 1; j >= 0; j--) {
            const prev = this.spans[j];
            if (prev.end <= index && prev.run !== null && prev.paragraph !== null && prev.paragraph._element === para._element) {
              return [prev.run, prev.paragraph];
            }
          }
          return [null, para];
        }
      }
    }
    const containing = this.spans.filter(
      (s) => s.start < index && index < s.end
    );
    if (containing.length > 0) {
      const span = containing[0];
      if (span.run === null) {
        if (span.paragraph === null) {
          return this.get_insertion_anchor(span.end, rebuild_map);
        }
        return [null, span.paragraph];
      } else {
        const offset = index - span.start + (span.run_offset || 0);
        const [left] = this._split_run_at_index(span.run, offset);
        if (rebuild_map) this._build_map();
        return [left, span.paragraph];
      }
    }
    if (index === 0 && this.spans.length > 0) {
      for (const s of this.spans) if (s.run) return [s.run, s.paragraph];
      for (const s of this.spans) if (s.paragraph) return [null, s.paragraph];
      return [null, null];
    }
    const preceding_gap = this.spans.filter((s) => s.end < index);
    if (preceding_gap.length > 0) {
      for (let i2 = preceding_gap.length - 1; i2 >= 0; i2--) {
        if (preceding_gap[i2].run)
          return [preceding_gap[i2].run, preceding_gap[i2].paragraph];
      }
      for (let i2 = preceding_gap.length - 1; i2 >= 0; i2--) {
        if (preceding_gap[i2].paragraph)
          return [null, preceding_gap[i2].paragraph];
      }
    }
    return [null, null];
  }
  _split_run_at_index(run, split_index) {
    const text = get_run_text(run);
    const left_text = text.substring(0, split_index);
    const right_text = text.substring(split_index);
    const new_r_element = run._element.cloneNode(true);
    const new_children = Array.from(new_r_element.childNodes);
    for (const child of new_children) {
      if (child.nodeType === 1 && child.tagName === "w:rPr") {
        continue;
      }
      new_r_element.removeChild(child);
    }
    const _child_len = (c) => {
      const tag = c.tagName;
      if (tag === QN_W_T || tag === QN_W_DELTEXT) {
        return (c.textContent || "").length;
      } else if (tag === QN_W_TAB || tag === "w:ptab" || tag === "w:noBreakHyphen" || tag === QN_W_BR || tag === QN_W_CR) {
        return 1;
      }
      return 0;
    };
    let current_offset = 0;
    const orig_children = Array.from(run._element.childNodes);
    for (const child of orig_children) {
      if (child.nodeType === 1 && child.tagName === "w:rPr") {
        continue;
      }
      const c_len = child.nodeType === 1 ? _child_len(child) : 0;
      if (c_len === 0) {
        if (current_offset < split_index) {
        } else {
          run._element.removeChild(child);
          new_r_element.appendChild(child);
        }
      } else {
        if (current_offset + c_len <= split_index) {
          current_offset += c_len;
        } else if (current_offset >= split_index) {
          run._element.removeChild(child);
          new_r_element.appendChild(child);
          current_offset += c_len;
        } else {
          const offset_in_child = split_index - current_offset;
          const raw = child.textContent || "";
          const left_str = raw.substring(0, offset_in_child);
          const right_str = raw.substring(offset_in_child);
          child.textContent = left_str;
          if (left_str.startsWith(" ") || left_str.endsWith(" ") || left_str.includes("\n")) {
            child.setAttribute("xml:space", "preserve");
          } else {
            child.removeAttribute("xml:space");
          }
          const right_child = child.cloneNode(true);
          right_child.textContent = right_str;
          if (right_str.startsWith(" ") || right_str.endsWith(" ") || right_str.includes("\n")) {
            right_child.setAttribute("xml:space", "preserve");
          } else {
            right_child.removeAttribute("xml:space");
          }
          new_r_element.appendChild(right_child);
          current_offset += c_len;
        }
      }
    }
    if (run._element.parentNode) {
      run._element.parentNode.insertBefore(
        new_r_element,
        run._element.nextSibling
      );
    }
    const new_run = new Run(new_r_element, run._parent);
    new_run.sdtStack = run.sdtStack;
    return [run, new_run];
  }
  get_context_at_range(start_idx, end_idx) {
    const real_spans = this.spans.filter(
      (s) => s.run && s.end > start_idx && s.start < end_idx
    );
    if (real_spans.length > 0) return real_spans[0];
    return null;
  }
};
function comment_entries(comment) {
  if (typeof comment === "string") return comment ? [{ text: comment }] : [];
  return (comment || []).filter((entry) => entry && entry.text);
}
function comment_text(comment) {
  if (comment === null || comment === void 0 || typeof comment === "string") return comment ?? null;
  return comment_entries(comment).map((entry) => entry.text).join("\n\n") || null;
}
function describe_invalid_comment(comment) {
  if (comment === null || comment === void 0 || typeof comment === "string") return null;
  if (!Array.isArray(comment)) {
    return "`comment` must be a string or a list of {text, author?} objects.";
  }
  for (const [i2, entry] of comment.entries()) {
    if (!entry || typeof entry !== "object" || typeof entry.text !== "string") {
      return `\`comment[${i2}]\` must be an object with a string \`text\` (and an optional string \`author\`).`;
    }
    const author = entry.author;
    if (author !== void 0 && author !== null && typeof author !== "string") {
      return `\`comment[${i2}].author\` must be a string.`;
    }
  }
  return null;
}
function _count_standalone_underscores(s) {
  let count = 0;
  let i2 = 0;
  const n = s.length;
  const isAlnum = (char) => /[a-zA-Z0-9]/.test(char);
  while (i2 < n) {
    if (s[i2] === "_") {
      let is_double = false;
      if (i2 > 0 && s[i2 - 1] === "_" || i2 < n - 1 && s[i2 + 1] === "_") {
        is_double = true;
      }
      let is_intra = false;
      if (i2 > 0 && isAlnum(s[i2 - 1]) && i2 < n - 1 && isAlnum(s[i2 + 1])) {
        is_intra = true;
      }
      if (!is_double && !is_intra) {
        count++;
      }
    }
    i2++;
  }
  return count;
}
var BOUNDARY_PUNCT = /* @__PURE__ */ new Set([".", ",", ";", "!", "?"]);
var isWordChar = (c) => /[\p{L}\p{N}_]/u.test(c);
function splitsPrefixToken(target, new_val, i2) {
  for (const s of [target, new_val]) {
    const a = s[i2 - 1];
    const b = s[i2];
    if (/\s/.test(a) || /\s/.test(b)) continue;
    if (isWordChar(a) && BOUNDARY_PUNCT.has(b) && (i2 + 1 >= s.length || !isWordChar(s[i2 + 1]))) continue;
    if (isWordChar(b) && BOUNDARY_PUNCT.has(a) && (i2 < 2 || !isWordChar(s[i2 - 2]))) continue;
    return true;
  }
  return false;
}
function trim_common_context(target, new_val) {
  if (!target || !new_val) return [0, 0];
  const isSpace = (char) => /\s/.test(char);
  let prefix_len = 0;
  let limit = Math.min(target.length, new_val.length);
  while (prefix_len < limit && target[prefix_len] === new_val[prefix_len]) {
    prefix_len++;
  }
  if (prefix_len < target.length && prefix_len < new_val.length) {
    while (prefix_len > 0 && splitsPrefixToken(target, new_val, prefix_len)) {
      prefix_len--;
    }
  }
  while (prefix_len > 0) {
    if (prefix_len < target.length) {
      const charSeq = target.substring(prefix_len - 1, prefix_len + 1);
      if (charSeq === "**" || charSeq === "__") {
        prefix_len--;
        continue;
      }
    }
    const left = target.substring(0, prefix_len);
    const b_count = (left.match(/\*\*/g) || []).length;
    const u2_count = (left.match(/__/g) || []).length;
    const u1_count = _count_standalone_underscores(left);
    if (b_count % 2 !== 0) {
      prefix_len = left.lastIndexOf("**");
      continue;
    }
    if (u2_count % 2 !== 0) {
      prefix_len = left.lastIndexOf("__");
      continue;
    }
    if (u1_count % 2 !== 0) {
      let idx = left.length - 1;
      const isAlnum = (char) => /[a-zA-Z0-9]/.test(char);
      while (idx >= 0) {
        if (left[idx] === "_" && (idx === 0 || left[idx - 1] !== "_") && (idx === left.length - 1 || left[idx + 1] !== "_")) {
          const is_intra = idx > 0 && isAlnum(left[idx - 1]) && idx < left.length - 1 && isAlnum(left[idx + 1]);
          if (!is_intra) {
            prefix_len = idx;
            break;
          }
        }
        idx--;
      }
      continue;
    }
    let temp_len = prefix_len;
    let hit_header = false;
    while (temp_len > 0) {
      const char = target[temp_len - 1];
      if (char === "#") {
        prefix_len = temp_len - 1;
        while (prefix_len > 0 && target[prefix_len - 1] !== "\n") {
          prefix_len--;
        }
        hit_header = true;
        break;
      }
      if (char === "\n") break;
      temp_len--;
    }
    if (hit_header) continue;
    break;
  }
  let suffix_len = 0;
  const target_rem_len = target.length - prefix_len;
  const new_rem_len = new_val.length - prefix_len;
  const limit_suffix = Math.min(target_rem_len, new_rem_len);
  while (suffix_len < limit_suffix && target[target.length - 1 - suffix_len] === new_val[new_val.length - 1 - suffix_len]) {
    suffix_len++;
  }
  if (suffix_len > 0) {
    while (suffix_len > 0) {
      let target_split = false;
      if (suffix_len < target.length) {
        target_split = !isSpace(target[target.length - 1 - suffix_len]) && !isSpace(target[target.length - suffix_len]);
      }
      let new_split = false;
      if (suffix_len < new_val.length) {
        new_split = !isSpace(new_val[new_val.length - 1 - suffix_len]) && !isSpace(new_val[new_val.length - suffix_len]);
      }
      if (target_split || new_split) {
        suffix_len--;
      } else {
        break;
      }
    }
  }
  while (suffix_len > 0) {
    const idx = target.length - suffix_len;
    if (idx > 0) {
      const charSeq = target.substring(idx - 1, idx + 1);
      if (charSeq === "**" || charSeq === "__") {
        suffix_len--;
        continue;
      }
    }
    const right = target.substring(target.length - suffix_len);
    const b_count = (right.match(/\*\*/g) || []).length;
    const u2_count = (right.match(/__/g) || []).length;
    const u1_count = _count_standalone_underscores(right);
    if (b_count % 2 !== 0) {
      suffix_len -= right.indexOf("**") + 2;
      continue;
    }
    if (u2_count % 2 !== 0) {
      suffix_len -= right.indexOf("__") + 2;
      continue;
    }
    if (u1_count % 2 !== 0) {
      let idx_in_right = 0;
      const isAlnum = (char) => /[a-zA-Z0-9]/.test(char);
      while (idx_in_right < right.length) {
        if (right[idx_in_right] === "_" && (idx_in_right === 0 || right[idx_in_right - 1] !== "_") && (idx_in_right === right.length - 1 || right[idx_in_right + 1] !== "_")) {
          const is_intra = idx_in_right > 0 && isAlnum(right[idx_in_right - 1]) && idx_in_right < right.length - 1 && isAlnum(right[idx_in_right + 1]);
          if (!is_intra) {
            suffix_len -= idx_in_right + 1;
            break;
          }
        }
        idx_in_right++;
      }
      continue;
    }
    break;
  }
  if (suffix_len > 0 && /^\s+$/.test(target.substring(target.length - suffix_len))) {
    suffix_len = 0;
  }
  for (const marker of ["**", "__", "_"]) {
    const mlen = marker.length;
    const tgt_rem = target.substring(prefix_len, target.length - suffix_len);
    const new_rem = new_val.substring(prefix_len, new_val.length - suffix_len);
    if (tgt_rem.startsWith(marker) && new_rem.startsWith(marker) && tgt_rem.endsWith(marker) && new_rem.endsWith(marker) && tgt_rem.length >= 2 * mlen && new_rem.length >= 2 * mlen) {
      prefix_len += mlen;
      suffix_len += mlen;
    }
  }
  return [prefix_len, suffix_len];
}
function _words_to_chars(text1, text2) {
  const token_array = [];
  const token_hash = /* @__PURE__ */ Object.create(null);
  const split_pattern = /(\s+|[\p{L}\p{N}_]+|[^\p{L}\p{N}_\s])/gu;
  const encode_text = (text) => {
    const tokens = text.split(split_pattern).filter(Boolean);
    let encoded_chars = "";
    for (const token of tokens) {
      if (token in token_hash) {
        encoded_chars += String.fromCharCode(token_hash[token]);
      } else {
        const code = token_array.length;
        token_hash[token] = code;
        token_array.push(token);
        encoded_chars += String.fromCharCode(code);
      }
    }
    return encoded_chars;
  };
  return [encode_text(text1), encode_text(text2), token_array];
}
function generate_edits_from_text(original_text, modified_text) {
  const dmp = new import_diff_match_patch3.default.diff_match_patch();
  dmp.Diff_Timeout = 2;
  const [chars1, chars2, token_array] = _words_to_chars(
    original_text,
    modified_text
  );
  const diffs = dmp.diff_main(chars1, chars2, false);
  dmp.diff_cleanupSemantic(diffs);
  for (let i2 = 0; i2 < diffs.length; i2++) {
    const chars = diffs[i2][1];
    let text = "";
    for (let j = 0; j < chars.length; j++)
      text += token_array[chars.charCodeAt(j)];
    diffs[i2][1] = text;
  }
  const edits = [];
  let current_original_index = 0;
  let pending_delete = null;
  for (const [op, text] of diffs) {
    if (op === 0) {
      if (pending_delete) {
        const [idx, del_txt] = pending_delete;
        edits.push({
          type: "modify",
          target_text: del_txt,
          new_text: "",
          comment: "Diff: Text deleted",
          _match_start_index: idx
        });
        pending_delete = null;
      }
      current_original_index += text.length;
    } else if (op === -1) {
      pending_delete = [current_original_index, text];
      current_original_index += text.length;
    } else if (op === 1) {
      if (pending_delete) {
        const [idx, del_txt] = pending_delete;
        edits.push({
          type: "modify",
          target_text: del_txt,
          new_text: text,
          comment: "Diff: Replacement",
          _match_start_index: idx
        });
        pending_delete = null;
      } else {
        edits.push({
          type: "modify",
          target_text: "",
          new_text: text,
          comment: "Diff: Text inserted",
          _match_start_index: current_original_index
        });
      }
    }
  }
  if (pending_delete) {
    const [idx, del_txt] = pending_delete;
    edits.push({
      type: "modify",
      target_text: del_txt,
      new_text: "",
      comment: "Diff: Text deleted",
      _match_start_index: idx
    });
  }
  return edits;
}
var PAGE_TARGET_CHARS = 19e3;
var APPENDIX_MARKER = "<!-- READONLY_BOUNDARY_START -->";
var _CRITIC_TOKENS = {
  "{++": "++}",
  "{--": "--}",
  "{==": "==}",
  "{>>": "<<}"
};
var _CHG_ID_PATTERN = /\bChg:(\d+)\b/g;
function split_structural_appendix(markdown) {
  if (!markdown) return ["", ""];
  const idx = markdown.indexOf(APPENDIX_MARKER);
  if (idx === -1) return [markdown, ""];
  const line_start = markdown.lastIndexOf("\n", idx) + 1;
  const body = markdown.substring(0, line_start).trimEnd();
  const appendix = markdown.substring(line_start);
  return [body, appendix];
}
function paginate(markdown_body, structural_appendix = "") {
  if (!markdown_body) {
    const appendix_clean = structural_appendix ? structural_appendix.trim() : "";
    const content = appendix_clean;
    return {
      pages: [{
        page: 1,
        total_pages: 1,
        has_next: false,
        has_prev: false,
        tracked_change_count: _count_tracked_changes(content),
        page_content: content
      }],
      total_pages: 1,
      body_pages: [""],
      body_page_offsets: [0]
    };
  }
  const block_records = _tokenize_into_atomic_blocks(markdown_body);
  const [body_pages, body_page_offsets] = _assemble_pages(block_records);
  let final_pages;
  if (structural_appendix && structural_appendix.trim()) {
    const appendix = structural_appendix.trim();
    final_pages = body_pages.map((bp) => bp ? `${bp}

${appendix}` : appendix);
  } else {
    final_pages = [...body_pages];
  }
  const total = final_pages.length;
  const page_infos = final_pages.map((content, i2) => ({
    page: i2 + 1,
    total_pages: total,
    has_next: i2 + 1 < total,
    has_prev: i2 + 1 > 1,
    tracked_change_count: _count_tracked_changes(content),
    page_content: content
  }));
  return {
    pages: page_infos,
    total_pages: total,
    body_pages,
    body_page_offsets
  };
}
function _tokenize_into_atomic_blocks(markdown_body) {
  const raw_blocks = _split_on_safe_paragraph_breaks(markdown_body);
  const merged = _merge_footnote_sections(raw_blocks);
  const refined = [];
  for (const [block_text, block_offset] of merged) {
    if (block_text.includes(PAGE_BREAK_TOKEN)) {
      const parts = block_text.split(PAGE_BREAK_TOKEN);
      let curr_offset = block_offset;
      for (let idx = 0; idx < parts.length; idx++) {
        const part = parts[idx];
        const is_last_part = idx === parts.length - 1;
        if (part || !is_last_part) {
          refined.push([part, curr_offset, !is_last_part]);
        }
        curr_offset += part.length + PAGE_BREAK_TOKEN.length;
      }
    } else {
      refined.push([block_text, block_offset, false]);
    }
  }
  return refined;
}
function _split_on_safe_paragraph_breaks(text) {
  const counters = { "++}": 0, "--}": 0, "==}": 0, "<<}": 0 };
  const blocks = [];
  let block_start = 0;
  let i2 = 0;
  const n = text.length;
  while (i2 < n) {
    let matched_open = false;
    for (const [open_tok, close_tok] of Object.entries(_CRITIC_TOKENS)) {
      if (text.startsWith(open_tok, i2)) {
        counters[close_tok]++;
        i2 += open_tok.length;
        matched_open = true;
        break;
      }
    }
    if (matched_open) continue;
    let matched_close = false;
    for (const close_tok of Object.values(_CRITIC_TOKENS)) {
      if (text.startsWith(close_tok, i2)) {
        if (counters[close_tok] > 0) counters[close_tok]--;
        i2 += close_tok.length;
        matched_close = true;
        break;
      }
    }
    if (matched_close) continue;
    if (text[i2] === "\n" && i2 + 1 < n && text[i2 + 1] === "\n") {
      if (Object.values(counters).every((c) => c === 0)) {
        const block_text = text.substring(block_start, i2);
        if (block_text) blocks.push([block_text, block_start]);
        let j = i2;
        while (j < n && text[j] === "\n") j++;
        i2 = j;
        block_start = i2;
        continue;
      }
    }
    i2++;
  }
  if (block_start < n) {
    const block_text = text.substring(block_start, n);
    if (block_text) blocks.push([block_text, block_start]);
  }
  return blocks;
}
function _merge_footnote_sections(blocks) {
  if (!blocks.length) return blocks;
  const merged = [];
  let i2 = 0;
  while (i2 < blocks.length) {
    const [block_text, block_offset] = blocks[i2];
    const stripped = block_text.trimStart();
    const is_section_header = stripped.startsWith("## Footnotes") || stripped.startsWith("## Endnotes");
    if (!is_section_header) {
      merged.push([block_text, block_offset]);
      i2++;
      continue;
    }
    let accumulated_text = block_text;
    let j = i2 + 1;
    while (j < blocks.length) {
      const [next_text] = blocks[j];
      const next_stripped = next_text.trimStart();
      if (next_stripped.startsWith("[^fn-") || next_stripped.startsWith("[^en-")) {
        accumulated_text = `${accumulated_text}

${next_text}`;
        j++;
      } else {
        break;
      }
    }
    merged.push([accumulated_text, block_offset]);
    i2 = j;
  }
  return merged;
}
function _assemble_pages(block_records) {
  if (!block_records.length) return [[""], [0]];
  const pages = [];
  const page_starts = [];
  let current_blocks = [];
  let current_size = 0;
  let current_start = -1;
  const flush_current = () => {
    if (current_blocks.length > 0) {
      pages.push(current_blocks.join("\n\n"));
      page_starts.push(current_start);
    }
    current_blocks = [];
    current_size = 0;
    current_start = -1;
  };
  for (const [block_text, block_offset, force_split] of block_records) {
    const block_size = block_text.length;
    const added_size = block_size + (current_blocks.length > 0 ? 2 : 0);
    if (current_blocks.length > 0 && current_size + added_size > PAGE_TARGET_CHARS) {
      flush_current();
    }
    if (current_blocks.length === 0 && block_size > PAGE_TARGET_CHARS) {
      pages.push(block_text);
      page_starts.push(block_offset);
      continue;
    }
    if (current_blocks.length === 0) current_start = block_offset;
    current_blocks.push(block_text);
    current_size += current_size > 0 ? added_size : block_size;
    if (force_split) flush_current();
  }
  flush_current();
  if (!pages.length) return [[""], [0]];
  return [pages, page_starts];
}
function _count_tracked_changes(page_content) {
  const matches = [...page_content.matchAll(_CHG_ID_PATTERN)];
  const distinct = new Set(matches.map((m) => m[1]));
  return distinct.size;
}
var AMBIGUITY_EXAMPLES_CAP = 5;
var AMBIGUITY_CONTEXT_CHARS = 50;
function format_ambiguity_error(edit_index, target_text, haystack, match_positions) {
  const total = match_positions.length;
  if (total < 2) {
    throw new Error(
      `format_ambiguity_error requires at least 2 matches, got ${total}`
    );
  }
  const shown = match_positions.slice(0, AMBIGUITY_EXAMPLES_CAP);
  const remaining = total - shown.length;
  const lines = [
    `- Edit ${edit_index} Failed: Ambiguous match. Target text appears ${total} times. First ${shown.length} occurrences:`
  ];
  for (let i2 = 0; i2 < shown.length; i2++) {
    const [start, end] = shown[i2];
    const pre_start = Math.max(0, start - AMBIGUITY_CONTEXT_CHARS);
    const post_end = Math.min(haystack.length, end + AMBIGUITY_CONTEXT_CHARS);
    const pre_context = haystack.substring(pre_start, start).replace(/\n/g, " ");
    const post_context = haystack.substring(end, post_end).replace(/\n/g, " ");
    let match_text = haystack.substring(start, end).replace(/\n/g, " ");
    if (match_text.length > 50) {
      match_text = match_text.substring(0, 25) + "..." + match_text.substring(match_text.length - 20);
    }
    const prefix_marker = pre_start > 0 ? "..." : "";
    const suffix_marker = post_end < haystack.length ? "..." : "";
    lines.push(
      `    ${i2 + 1}. "${prefix_marker}${pre_context}[${match_text}]${post_context}${suffix_marker}"`
    );
  }
  if (remaining > 0) {
    lines.push(`    ... and ${remaining} more occurrence(s) not shown.`);
  }
  lines.push("  To resolve, re-send this edit using ONE of these strategies:");
  lines.push(
    '    1. RECOMMENDED: Provide more surrounding context in your target_text to uniquely identify a single location (keep the default "match_mode": "strict").'
  );
  lines.push(
    `    2. Set "match_mode": "all" to modify ALL ${total} occurrences \u2014 only after verifying from the occurrence list above that EVERY occurrence should change.`
  );
  lines.push(
    '    3. Set "match_mode": "first" to modify only the FIRST occurrence \u2014 only after verifying the first occurrence above is the one you intend to change.'
  );
  return lines.join("\n");
}
var CORE_VERSION = "4.2.2";
function findDescendantsByLocalName(element, localName) {
  const result = [];
  const all = element.getElementsByTagName("*");
  for (let i2 = 0; i2 < all.length; i2++) {
    const tag = all[i2].tagName;
    if (tag === localName || tag.endsWith(":" + localName)) {
      result.push(all[i2]);
    }
  }
  return result;
}
var SETTINGS_PART_PATH = "word/settings.xml";
var KNOWN_EDIT_MODES = /* @__PURE__ */ new Set([
  "readOnly",
  "forms",
  "comments",
  "trackedChanges"
]);
var MODE_PROSE = {
  readOnly: "read-only",
  forms: "fill-in-forms",
  comments: "comments-only",
  trackedChanges: "tracked-changes-only"
};
var UNPROTECTED = Object.freeze({
  edit: null,
  enforced: false
});
function isProtectionActive(p) {
  return p.edit !== null && p.enforced;
}
function describeProtection(p) {
  if (p.edit === null) return "unprotected";
  const prose = MODE_PROSE[p.edit] ?? p.edit;
  return `${prose}, ${p.enforced ? "enforced" : "not enforced"}`;
}
function isTruthy(value) {
  if (value === null || value === void 0) return true;
  return !["0", "false", "off"].includes(value.toLowerCase());
}
function readDocumentProtection(doc) {
  let element = null;
  try {
    const part = doc?.pkg?.getPartByPath?.(SETTINGS_PART_PATH);
    if (!part?._element) return UNPROTECTED;
    element = findDescendantsByLocalName(part._element, "documentProtection")[0] ?? null;
  } catch {
    return UNPROTECTED;
  }
  if (!element) return UNPROTECTED;
  let edit = null;
  let enforcement = null;
  const attrs = element.attributes;
  if (attrs) {
    for (let i2 = 0; i2 < attrs.length; i2++) {
      const attr = attrs[i2];
      const local = (attr.name ?? "").split(":").pop() ?? "";
      if (local === "edit") edit = attr.value;
      else if (local === "enforcement") enforcement = attr.value;
    }
  }
  if (edit === null || !KNOWN_EDIT_MODES.has(edit)) {
    return UNPROTECTED;
  }
  return { edit, enforced: isTruthy(enforcement) };
}
var IGNORE_CONTROL_LOCKS = "ignore_control_locks";
var IGNORE_DOCUMENT_PROTECTION = "ignore_document_protection";
var ALLOW_UNTRACKED_WRITES = "allow_untracked_writes";
var NO_OVERRIDES = Object.freeze({
  ignore_control_locks: false,
  ignore_document_protection: false,
  allow_untracked_writes: false
});
function anyOverrideUsed(o) {
  return o.ignore_control_locks || o.ignore_document_protection || o.allow_untracked_writes;
}
function describeControl(info) {
  const parts = [`CC:${info.ordinal}`];
  if (info.alias) parts.push(`"${info.alias}"`);
  if (info.tag) parts.push(`(tag: ${info.tag})`);
  return parts.join(" ");
}
function gateError(editNumber, opts) {
  let text = `- Edit ${editNumber} Failed: ${opts.subject} ${opts.rule} ${endSentence(opts.alternative)}`;
  if (opts.override) {
    text += ` Pass ${opts.override}=true to override deliberately.`;
  }
  return text.split(/\s+/).join(" ");
}
function endSentence(text) {
  const stripped = text.replace(/\s+$/, "");
  return /[.!?:]$/.test(stripped) ? stripped : `${stripped}.`;
}
function lockedAncestor(controls) {
  return controls.find((i2) => i2.contentLocked) ?? null;
}
function checkContentLock(editNumber, controls, overrides = NO_OVERRIDES) {
  if (overrides.ignore_control_locks) return null;
  const info = lockedAncestor(controls);
  if (!info) return null;
  return gateError(editNumber, {
    subject: `edit targets content inside ${describeControl(info)}, which is content-locked (sdtContentLocked).`,
    rule: "Word refuses edits inside locked controls, so this edit would silently fail to appear in the document.",
    alternative: "Remove the lock in Word (Developer -> Properties)",
    override: IGNORE_CONTROL_LOCKS
  });
}
function checkGroupRegion(editNumber, controls, overrides = NO_OVERRIDES) {
  if (overrides.ignore_control_locks) return null;
  const group = controls.find((i2) => i2.cls === "group");
  if (!group) return null;
  if (controls.some((i2) => i2.cls !== "group")) return null;
  return gateError(editNumber, {
    subject: `edit targets text inside ${describeControl(group)}, which is a group (a locked region).`,
    rule: "Word treats a group's own text as fixed boilerplate and only permits edits to the fields nested inside it.",
    alternative: "Target one of the nested controls instead",
    override: IGNORE_CONTROL_LOCKS
  });
}
function checkDeleteLock(editNumber, controls, deletesEntireControl, overrides = NO_OVERRIDES) {
  if (overrides.ignore_control_locks) return null;
  if (!deletesEntireControl) return null;
  const info = controls.find((i2) => i2.deleteLocked);
  if (!info) return null;
  return gateError(editNumber, {
    subject: `edit would remove ${describeControl(info)} itself, which is delete-locked (sdtLocked).`,
    rule: "Word refuses to delete a locked control, and hoisting its content out would dissolve the wrapper.",
    alternative: "Delete the control's CONTENT instead (the wrapper stays, leaving an empty field)",
    override: IGNORE_CONTROL_LOCKS
  });
}
function checkProtectionBlocksEdit(editNumber, protection, opts = {}) {
  const overrides = opts.overrides ?? NO_OVERRIDES;
  if (!isProtectionActive(protection)) return null;
  if (overrides.ignore_document_protection) return null;
  const described = describeProtection(protection);
  if (protection.edit === "readOnly") {
    return gateError(editNumber, {
      subject: `the document is protected (${described}).`,
      rule: "Word blocks every modification while read-only protection is enforced.",
      alternative: "Remove the restriction in Word (Review -> Restrict Editing -> Stop Protection)",
      override: IGNORE_DOCUMENT_PROTECTION
    });
  }
  if (protection.edit === "comments") {
    if (opts.isCommentOnly) return null;
    return gateError(editNumber, {
      subject: `the document is protected (${described}).`,
      rule: "Word permits only comments while comments-only protection is enforced; text mutations are blocked.",
      alternative: "Attach a comment instead (set new_text equal to target_text and supply comment)",
      override: IGNORE_DOCUMENT_PROTECTION
    });
  }
  if (protection.edit === "forms") {
    const insideLeaf = (opts.controls ?? []).some((i2) => i2.cls !== "group");
    if (!insideLeaf) {
      return gateError(editNumber, {
        subject: `the document is protected (${described}).`,
        rule: "Word permits only form-field fills while fill-in-forms protection is enforced; body text outside a content control is locked.",
        alternative: "Target the content of a form field instead",
        override: IGNORE_DOCUMENT_PROTECTION
      });
    }
    return null;
  }
  return null;
}
function checkProtectionBlocksReview(actionNumber, actionType, protection, overrides = NO_OVERRIDES) {
  if (!isProtectionActive(protection)) return null;
  if (overrides.ignore_document_protection) return null;
  if (actionType !== "accept" && actionType !== "reject") return null;
  if (protection.edit !== "trackedChanges" && protection.edit !== "readOnly") {
    return null;
  }
  const rule = protection.edit === "readOnly" ? "Word blocks every modification while read-only protection is enforced." : "Resolving revisions is exactly what this protection forbids, so Word refuses Accept and Reject.";
  return `- Action ${actionNumber} Failed: the document is protected (${describeProtection(protection)}). ${rule} Remove the restriction in Word (Review -> Restrict Editing -> Stop Protection) or pass ${IGNORE_DOCUMENT_PROTECTION}=true to override deliberately.`;
}
function checkUntrackedWrite(editNumber, protection, overrides = NO_OVERRIDES) {
  if (!isProtectionActive(protection) || protection.edit !== "forms") return null;
  if (overrides.allow_untracked_writes) return null;
  return gateError(editNumber, {
    subject: `the document is protected (${describeProtection(protection)}).`,
    rule: "Word records fills in a forms-protected document as UNTRACKED changes, so Adeu cannot honour its guarantee that every write is a tracked change.",
    alternative: "Remove the protection to write tracked changes normally",
    override: ALLOW_UNTRACKED_WRITES
  });
}
var UNTRACKED_WRITE_NOTE = `written UNTRACKED: the document is forms-protected, where Word does not record revisions (${ALLOW_UNTRACKED_WRITES}=true was passed)`;
function checkPlaceholderTarget(editNumber, targetText, infos) {
  const needle = (targetText || "").trim();
  if (!needle) return null;
  for (const info of infos) {
    if (!info.showingPlaceholder) continue;
    const ghost = (info.placeholderText || "").trim();
    if (!ghost || !ghost.includes(needle)) continue;
    return gateError(editNumber, {
      subject: `target_text is the placeholder text of ${describeControl(info)}, which is EMPTY.`,
      rule: "Placeholder text is a ghost prompt, not content: Word discards it as soon as the field is filled, so an edit to it would be silently lost.",
      alternative: `Fill the field with set_field, or insert at its empty pair {#cc:${info.ordinal}}{#/cc:${info.ordinal}}`
    });
  }
  return null;
}
var CHECKBOX_STATES = ["[ ]", "[x]"];
function checkCheckboxEdit(editNumber, controls, targetText, newText) {
  const info = controls.find((i2) => i2.cls === "checkbox");
  if (!info) return null;
  const states = CHECKBOX_STATES;
  if (states.includes(targetText.trim()) && states.includes(newText.trim())) {
    return null;
  }
  return gateError(editNumber, {
    subject: `edit targets ${describeControl(info)}, which is a checkbox.`,
    rule: "Its [x] / [ ] projection reflects the w14:checked state rather than editable text, so replacing it with other text would leave the checkbox state unchanged.",
    alternative: "Toggle it by replacing [x] with [ ] (or the reverse), or use set_field"
  });
}
function checkBoundControl(editNumber, controls) {
  const info = controls.find((i2) => i2.bound);
  if (!info) return null;
  const where = info.bindingXpath ? ` (bound to ${info.bindingXpath})` : "";
  return gateError(editNumber, {
    subject: `edit targets the content of ${describeControl(info)}, which is data-bound${where}.`,
    rule: "Its text is a projection of an XML data store, and Word re-reads that store when the document opens, so an edit that skips the store is reverted.",
    alternative: "Use set_field, which writes the control and its bound store together"
  });
}
function crossedControlWalls(controlsInRange, controlsAtStart, controlsAtEnd) {
  const startSet = new Set(controlsAtStart);
  const endSet = new Set(controlsAtEnd);
  return controlsInRange.filter((i2) => startSet.has(i2) !== endSet.has(i2));
}
function checkBlockMergeAcrossControl(editNumber, crossed) {
  if (crossed.length === 0) return null;
  const names = crossed.map(describeControl).join(", ");
  return gateError(editNumber, {
    subject: `edit merges paragraphs across the boundary of ${names}.`,
    rule: "Content may not be hoisted into or out of a content control by a merge: the wrapper would gain or lose text that was never scoped to it.",
    alternative: "Split this into two edits, one on each side of the control boundary"
  });
}
function segmentationNote(controls) {
  const names = controls.map(describeControl).join(", ");
  return `segmented at the boundary of ${names}: only the text outside the control was changed`;
}
function overridesNote(overrides, controlsTouched) {
  if (!anyOverrideUsed(overrides)) return null;
  const used = [];
  if (overrides.ignore_control_locks) {
    const detail = controlsTouched.length > 0 ? ` (${controlsTouched.map(describeControl).join(", ")} edited inside locked controls)` : "";
    used.push(`${IGNORE_CONTROL_LOCKS}${detail}`);
  }
  if (overrides.ignore_document_protection) used.push(IGNORE_DOCUMENT_PROTECTION);
  if (overrides.allow_untracked_writes) used.push(ALLOW_UNTRACKED_WRITES);
  return "Overrides: " + used.join(", ");
}
function boundedLevenshtein(a, b, maxDist = 2) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  if (a.length === 0) return b.length <= maxDist ? b.length : maxDist + 1;
  if (b.length === 0) return a.length <= maxDist ? a.length : maxDist + 1;
  if (a.length > b.length) {
    const temp = a;
    a = b;
    b = temp;
  }
  let row = Array.from({ length: a.length + 1 }, (_, i2) => i2);
  for (let i2 = 1; i2 <= b.length; i2++) {
    const newRow = [i2];
    let minInRow = i2;
    for (let j = 1; j <= a.length; j++) {
      const cost = a[j - 1] === b[i2 - 1] ? 0 : 1;
      const val2 = Math.min(row[j] + 1, newRow[j - 1] + 1, row[j - 1] + cost);
      newRow.push(val2);
      if (val2 < minInRow) minInRow = val2;
    }
    if (minInRow > maxDist) return maxDist + 1;
    row = newRow;
  }
  return row[a.length] <= maxDist ? row[a.length] : maxDist + 1;
}
function _get_paragraph_text(p) {
  let text = "";
  const runs = findAllDescendants(p._element, "w:r");
  for (const r of runs) {
    let insideDel = false;
    let cur = r.parentNode;
    while (cur && cur.nodeType === 1) {
      if (cur.tagName === "w:del") {
        insideDel = true;
        break;
      }
      cur = cur.parentNode;
    }
    if (!insideDel) {
      text += get_run_text(new Run(r, p));
    }
  }
  return text;
}
var _TERM_BODY = "[A-Z][A-Za-z0-9\\s\\-&'\u2019]{1,60}";
var _LEADING_TERM_RE = new RegExp(
  `^(?:[\\d.\\-()a-zA-Z]+\\s*)?["\u201C](${_TERM_BODY})["\u201D]`,
  "d"
);
var _SENTENCE_TERM_RE = new RegExp(
  `(?<=[.;:!?])\\s+(?:[\\d.\\-()a-zA-Z]+\\s+)?["\u201C](${_TERM_BODY})["\u201D]`,
  "dg"
);
var _INLINE_TERM_RE = new RegExp(
  `\\([^)]*?["\u201C](${_TERM_BODY})["\u201D][^)]*?\\)`,
  "dg"
);
function extract_terms_from_paragraph(text) {
  const found = [];
  const leading = _LEADING_TERM_RE.exec(text);
  if (leading && leading.indices && leading.indices[1] && text.slice(leading[0].length).trim()) {
    found.push([leading.indices[1][0], leading[1].trim()]);
  }
  for (const m of text.matchAll(_SENTENCE_TERM_RE)) {
    const indices = m.indices;
    if (indices && indices[1]) found.push([indices[1][0], m[1].trim()]);
  }
  for (const m of text.matchAll(_INLINE_TERM_RE)) {
    const indices = m.indices;
    if (indices && indices[1]) found.push([indices[1][0], m[1].trim()]);
  }
  const terms = [];
  const seen_positions = /* @__PURE__ */ new Set();
  found.sort((a, b) => a[0] - b[0]);
  for (const [pos, term] of found) {
    if (seen_positions.has(pos)) continue;
    seen_positions.add(pos);
    terms.push(term);
  }
  return terms;
}
function extract_all_domain_metadata(doc, base_text) {
  const definitions = /* @__PURE__ */ Object.create(null);
  const duplicates = /* @__PURE__ */ new Set();
  const raw_anchors = /* @__PURE__ */ Object.create(null);
  const raw_references = [];
  for (const item of iter_block_items(doc)) {
    if (!(item instanceof Paragraph)) continue;
    const text = _get_paragraph_text(item).trim();
    if (!text) continue;
    for (const term of extract_terms_from_paragraph(text)) {
      if (definitions[term]) duplicates.add(term);
      else definitions[term] = { count: 0 };
    }
    const short_text = text.length > 60 ? text.substring(0, 60) + "..." : text;
    const nodes = findAllDescendants(item._element, "*");
    for (const node of nodes) {
      if (node.tagName === "w:bookmarkStart") {
        const b_name = node.getAttribute("w:name");
        if (b_name && (!b_name.startsWith("_") || b_name.startsWith("_Ref"))) {
          if (!raw_anchors[b_name]) {
            raw_anchors[b_name] = {
              anchored_to: short_text,
              referenced_from: []
            };
          }
        }
      }
      let target = null;
      if (node.tagName === "w:fldSimple") {
        const instr = node.getAttribute("w:instr") || "";
        const parts = instr.trim().split(/\s+/);
        if (parts.length > 1 && parts[0] === "REF") target = parts[1];
      } else if (node.tagName === "w:instrText") {
        const instr = node.textContent || "";
        const parts = instr.trim().split(/\s+/);
        if (parts.length > 1 && parts[0] === "REF") target = parts[1];
      }
      if (target) raw_references.push([target, short_text]);
    }
  }
  for (const [target, ref_text] of raw_references) {
    if (raw_anchors[target]) {
      raw_anchors[target].referenced_from.push(ref_text);
    }
  }
  const diagnostics = [];
  const def_keys = Object.keys(definitions);
  if (def_keys.length > 0) {
    const sorted_terms = def_keys.sort((a, b) => b.length - a.length);
    const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const alt = sorted_terms.map(escapeRegExp).join("|");
    const usage_pattern = new RegExp(`(?<!["\u201C])\\b(${alt})\\b(?![\u201D"])`, "g");
    for (const m of base_text.matchAll(usage_pattern)) {
      const matched_term = m[1];
      if (definitions[matched_term]) definitions[matched_term].count++;
    }
    for (const term of def_keys) {
      if (definitions[term].count === 0) {
        delete definitions[term];
        if (!duplicates.has(term)) {
          diagnostics.push(
            `[Warning] Unused Definition: '${term}' is defined but never used.`
          );
        }
      }
    }
  }
  for (const term of duplicates) {
    diagnostics.push(
      `[Error] Duplicate Definition: '${term}' is defined multiple times.`
    );
  }
  const stop_words = /* @__PURE__ */ new Set([
    "The",
    "This",
    "That",
    "Such",
    "A",
    "An",
    "Any",
    "All",
    "Some",
    "No",
    "Every",
    "Each",
    "As",
    "In",
    "Of",
    "For",
    "To",
    "On",
    "By",
    "With"
  ]);
  const all_cap_pattern = /\b[A-Z][a-zA-Z]*(?:\s+[A-Z][a-zA-Z]*)*\b/g;
  const all_caps = new Set(base_text.match(all_cap_pattern) || []);
  const valid_terms = new Set(Object.keys(definitions));
  const terms_by_first_letter = {};
  for (const term of valid_terms) {
    const fl2 = term[0].toLowerCase();
    if (!terms_by_first_letter[fl2]) terms_by_first_letter[fl2] = [];
    terms_by_first_letter[fl2].push(term);
  }
  const candidates_by_term = /* @__PURE__ */ Object.create(null);
  for (const raw_candidate of all_caps) {
    let candidate = raw_candidate.trim();
    const words = candidate.split(/\s+/);
    while (words.length > 0) {
      const first = words[0];
      const title = first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
      if (stop_words.has(title)) words.shift();
      else break;
    }
    candidate = words.join(" ");
    if (candidate.length < 4) continue;
    if (valid_terms.has(candidate)) continue;
    const first_letter = candidate[0].toLowerCase();
    let candidate_terms = terms_by_first_letter[first_letter] || [];
    if (candidate.length > 5) {
      for (const [k, v] of Object.entries(terms_by_first_letter)) {
        if (k !== first_letter) candidate_terms = candidate_terms.concat(v);
      }
    }
    for (const term of candidate_terms) {
      if (Math.abs(candidate.length - term.length) > 2) continue;
      if (candidate === term + "s" || candidate === term + "es") continue;
      if (term === candidate + "s" || term === candidate + "es") continue;
      const dist = boundedLevenshtein(candidate, term, 2);
      if (dist === 0 || dist > 2) continue;
      if (term.length <= 5) {
        if (dist > 1) continue;
        if (candidate[0].toLowerCase() !== term[0].toLowerCase()) continue;
      }
      if (!candidates_by_term[term]) candidates_by_term[term] = [];
      if (!candidates_by_term[term].includes(candidate))
        candidates_by_term[term].push(candidate);
    }
  }
  for (const [term, candidates] of Object.entries(candidates_by_term)) {
    candidates.sort();
    const c_str = candidates.map((c) => `'${c}'`).join(", ");
    diagnostics.push(`[Info] Possible Typos for '${term}': Found ${c_str}`);
  }
  function diag_sort_key(msg) {
    if (msg.startsWith("[Error]")) return 0;
    if (msg.startsWith("[Warning]")) return 1;
    return 2;
  }
  diagnostics.sort((a, b) => {
    const keyA = diag_sort_key(a);
    const keyB = diag_sort_key(b);
    if (keyA !== keyB) return keyA - keyB;
    return a.localeCompare(b);
  });
  return [definitions, diagnostics, raw_anchors];
}
function extract_document_settings_warnings(doc) {
  const warnings = [];
  const settingsPart = doc.pkg.getPartByPath("word/settings.xml");
  if (!settingsPart) return warnings;
  const isTruthy2 = (el) => {
    if (!el.hasAttribute("w:val")) return true;
    const val2 = (el.getAttribute("w:val") || "").toLowerCase();
    return val2 !== "0" && val2 !== "false" && val2 !== "off";
  };
  const removePersonal = findDescendantsByLocalName(
    settingsPart._element,
    "removePersonalInformation"
  );
  if (removePersonal.length > 0 && isTruthy2(removePersonal[0])) {
    warnings.push(
      "[Warning] Privacy flag `removePersonalInformation` is enabled in word/settings.xml. Microsoft Word will strip the `w:author`, `w:initials`, and `w:date` attributes from every tracked change and comment the next time this document is opened and saved. Edits made by this agent will lose attribution, breaking audit trails and any multi-turn workflow that relies on identifying prior edits."
    );
  }
  const removeDateTime = findDescendantsByLocalName(
    settingsPart._element,
    "removeDateAndTime"
  );
  if (removeDateTime.length > 0 && isTruthy2(removeDateTime[0])) {
    warnings.push(
      "[Warning] Privacy flag `removeDateAndTime` is enabled in word/settings.xml. Microsoft Word will strip the `w:date` attribute from every tracked change and comment the next time this document is opened and saved. Timestamps on this agent's edits will be lost on the next Word save."
    );
  }
  return warnings;
}
function content_controls_appendix_section(doc, base_text) {
  try {
    const counts = fieldSummary(doc);
    const protection = readDocumentProtection(doc);
    return renderAppendixSection(
      counts,
      protection,
      'Read with mode="fields" for the full field ledger.'
    );
  } catch {
    return [];
  }
}
function build_structural_appendix(doc, base_text) {
  const [defs, diagnostics, anchors] = extract_all_domain_metadata(
    doc,
    base_text
  );
  const settings_warnings = extract_document_settings_warnings(doc);
  const lines = [
    "\n\n---",
    "",
    "<!-- READONLY_BOUNDARY_START -->",
    "# Document Structure (Read-Only)",
    "The content below is metadata describing the document's reference structure. Do not include this section in any tracked changes or edits \u2014 it is for your context only and will be discarded on write."
  ];
  let has_content = false;
  if (settings_warnings.length > 0) {
    has_content = true;
    lines.push("\n## Document Settings");
    for (const warning of settings_warnings) {
      lines.push(`- ${warning}`);
    }
  }
  const cc_lines = content_controls_appendix_section(doc, base_text);
  if (cc_lines.length > 0) {
    has_content = true;
    lines.push("");
    lines.push(...cc_lines);
  }
  if (Object.keys(defs).length > 0) {
    has_content = true;
    lines.push("\n## Defined Terms");
    for (const [term, data] of Object.entries(defs)) {
      lines.push(
        `- "${term}" \u2014 used ${data.count} time${data.count === 1 ? "" : "s"}.`
      );
    }
  }
  if (diagnostics.length > 0) {
    has_content = true;
    lines.push("\n## Semantic Diagnostics");
    for (const diag of diagnostics) {
      lines.push(`- ${diag}`);
    }
  }
  if (Object.keys(anchors).length > 0) {
    has_content = true;
    lines.push("\n## Named Anchors");
    for (const [b_name, data] of Object.entries(anchors)) {
      lines.push(`- ${b_name} \u2192 Anchored to: "${data.anchored_to}"`);
      for (const ref of data.referenced_from) {
        lines.push(`  - Referenced from: "${ref}"`);
      }
    }
  }
  if (has_content) {
    return lines.join("\n");
  }
  return "";
}
async function extractTextFromBuffer(buffer, cleanView = false, includeAppendix = true, resolveNumbering = true) {
  const doc = await DocumentObject.load(Buffer.from(buffer));
  return _extractTextFromDoc(
    doc,
    cleanView,
    includeAppendix,
    false,
    false,
    resolveNumbering
  );
}
function _extractTextFromDoc(doc, cleanView = false, includeAppendix = true, return_paragraph_offsets = false, return_structure = false, resolveNumbering = true) {
  const comments_map = extract_comments_data(doc.pkg);
  const full_text = [];
  const paragraph_offsets = /* @__PURE__ */ new Map();
  const structure = return_structure ? { part_ranges: [], tables: [] } : null;
  let cursor = 0;
  const sdtInfos = assignOrdinals(
    Array.from(iter_document_parts_with_kind(doc)).map(
      ([part]) => partElement(part)
    )
  );
  for (const [part, part_kind] of iter_document_parts_with_kind(doc)) {
    if (cleanView && part?.in_deleted_anchor) {
      continue;
    }
    const part_cursor = full_text.length > 0 ? cursor + 2 : cursor;
    const partRef = part.part || part;
    const [partStyleCache] = _get_style_cache(partRef);
    const numberingTracker = new NumberingTracker(
      partRef,
      partStyleCache,
      resolveNumbering
    );
    const part_text = _extract_blocks(
      part,
      comments_map,
      cleanView,
      part_cursor,
      return_paragraph_offsets ? paragraph_offsets : void 0,
      structure ? structure.tables : void 0,
      sdtInfos,
      false,
      numberingTracker,
      resolveNumbering
    );
    if (part_text) {
      if (full_text.length > 0) cursor += 2;
      full_text.push(part_text);
      if (structure) {
        structure.part_ranges.push([cursor, cursor + part_text.length, part_kind]);
      }
      cursor += part_text.length;
    }
  }
  let base_text = full_text.join("\n\n");
  if (includeAppendix) {
    const appendix = build_structural_appendix(doc, base_text);
    if (appendix) base_text += appendix;
  }
  if (return_paragraph_offsets) {
    return { text: base_text, paragraph_offsets };
  }
  if (structure) {
    return { text: base_text, structure };
  }
  return base_text;
}
function _extract_blocks(container, comments_map, cleanView, cursor, paragraph_offsets, table_acc, sdtInfos, inCell = false, numbering_tracker, resolve_numbering = true) {
  const part = container.part || container;
  const [style_cache, default_pstyle] = _get_style_cache(part);
  const tracker = numbering_tracker ?? new NumberingTracker(part, style_cache, resolve_numbering);
  const blocks = [];
  let local_cursor = cursor;
  let is_first_block = true;
  let is_first_para = true;
  if (container.constructor && container.constructor.name === "NotesPart") {
    const header = container.note_type === "fn" ? "## Footnotes" : "## Endnotes";
    const sep = `---
${header}`;
    blocks.push(sep);
    local_cursor += sep.length;
    is_first_block = false;
  }
  for (const item of iter_block_items(container, !!sdtInfos)) {
    if (!is_first_block) local_cursor += 2;
    const block_start = local_cursor;
    if (item instanceof BlockSdt) {
      const info = sdtInfos ? sdtInfos.get(item.element) : void 0;
      const anchored = !!info && isAnchored(info);
      const joiner = inCell ? "" : "\n";
      const open_tok = anchored ? `${openToken(info)}${joiner}` : "";
      const inner = _extract_blocks(
        {
          _element: findChild(item.element, "w:sdtContent"),
          part: container.part || container
        },
        comments_map,
        cleanView,
        block_start + open_tok.length,
        paragraph_offsets,
        void 0,
        sdtInfos,
        inCell,
        tracker,
        resolve_numbering
      );
      if (inner) {
        const full = anchored ? `${open_tok}${inner}${joiner}${closeToken(info)}` : inner;
        blocks.push(full);
        local_cursor = block_start + full.length;
        is_first_block = false;
      } else if (!is_first_block) {
        local_cursor -= 2;
      }
      is_first_para = false;
    } else if (item.constructor.name === "FootnoteItem") {
      const fn_text = _extract_blocks(
        item,
        comments_map,
        cleanView,
        block_start,
        paragraph_offsets,
        void 0,
        sdtInfos,
        false,
        tracker,
        resolve_numbering
      );
      if (fn_text) {
        blocks.push(fn_text);
        local_cursor = block_start + fn_text.length;
        is_first_block = false;
      } else if (!is_first_block) {
        local_cursor -= 2;
      }
    } else if (item instanceof Paragraph) {
      const num_snap = tracker.snapshot();
      let prefix = get_paragraph_prefix(
        item,
        style_cache,
        default_pstyle,
        tracker,
        resolve_numbering
      );
      if (is_first_para && container.constructor.name === "FootnoteItem") {
        prefix = `[^${container.note_type}-${container.id}]: ` + prefix;
      }
      const p_text = build_paragraph_text(
        item,
        comments_map,
        cleanView,
        style_cache,
        default_pstyle,
        sdtInfos
      );
      if (cleanView && !p_text && paragraph_mark_is_deleted(item._element)) {
        tracker.restore(num_snap);
        if (!is_first_block) local_cursor -= 2;
        is_first_para = false;
        continue;
      }
      const full_block = prefix + p_text;
      blocks.push(full_block);
      if (paragraph_offsets) {
        paragraph_offsets.set(item._element, [block_start, full_block.length]);
      }
      local_cursor = block_start + full_block.length;
      is_first_para = false;
      is_first_block = false;
    } else if (item instanceof Table) {
      const geometry = table_acc ? { start: block_start, end: block_start, rows: [] } : null;
      const table_text = extract_table(
        item,
        comments_map,
        cleanView,
        block_start,
        paragraph_offsets,
        geometry,
        sdtInfos,
        tracker,
        resolve_numbering
      );
      if (table_text) {
        blocks.push(table_text);
        local_cursor = block_start + table_text.length;
        is_first_block = false;
        if (geometry && table_acc) {
          geometry.end = block_start + table_text.length;
          table_acc.push(geometry);
        }
      } else if (!is_first_block) {
        local_cursor -= 2;
      }
      is_first_para = false;
    }
  }
  return blocks.join("\n\n");
}
function anchoredWrapper(element, sdtInfos) {
  if (!sdtInfos) return null;
  const sdt = wrappingSdt(element);
  if (!sdt) return null;
  const info = sdtInfos.get(sdt);
  return info && isAnchored(info) ? info : null;
}
function extract_table(table, comments_map, cleanView, cursor, paragraph_offsets, geometry, sdtInfos, numbering_tracker, resolve_numbering = true) {
  const rows_text = [];
  let rows_processed = 0;
  let local_cursor = cursor;
  for (const row of table.rows) {
    const cell_texts = [];
    const seen_cells = /* @__PURE__ */ new Set();
    const trPr = findChild(row._element, "w:trPr");
    const ins = trPr ? findChild(trPr, "w:ins") : null;
    const del_node = trPr ? findChild(trPr, "w:del") : null;
    if (cleanView && del_node) continue;
    const row_start = local_cursor + (rows_processed > 0 ? 1 : 0);
    const wrapper_prefix_len = !cleanView && ins ? 4 : !cleanView && del_node ? 4 : 0;
    let cell_cursor = row_start + wrapper_prefix_len;
    let first_cell = true;
    for (const cell of row.cells) {
      if (seen_cells.has(cell)) continue;
      seen_cells.add(cell);
      if (!first_cell) cell_cursor += 3;
      const cellInfo = anchoredWrapper(cell._element, sdtInfos);
      const cellOpen = cellInfo ? openToken(cellInfo) : "";
      let cell_content = _extract_blocks(
        cell,
        comments_map,
        cleanView,
        cell_cursor + cellOpen.length,
        paragraph_offsets,
        void 0,
        sdtInfos,
        true,
        numbering_tracker,
        resolve_numbering
      );
      if (cellInfo) {
        cell_content = `${cellOpen}${cell_content}${closeToken(cellInfo)}`;
      }
      if (!cleanView) {
        const { paraId } = resolve_cell_anchor(
          cell._element,
          !cell_content || cell_content.trim() === ""
        );
        if (paraId) {
          const space_pad = cell_content && !cell_content.endsWith(" ") ? " " : "";
          cell_content = cell_content + `${space_pad}{#cell:${paraId}}`;
        }
      }
      cell_texts.push(cell_content);
      cell_cursor += cell_content.length;
      first_cell = false;
    }
    let row_str = cell_texts.join(" | ");
    const rowInfo = anchoredWrapper(row._element, sdtInfos);
    if (rowInfo) {
      row_str = `${openToken(rowInfo)}${row_str}${closeToken(rowInfo)}`;
    }
    if (!cleanView) {
      if (ins) {
        row_str = `{++ ${row_str} ++}{>>[Chg:${ins.getAttribute("w:id")} insert] ${ins.getAttribute("w:author") || "Unknown"}<<}`;
      } else if (del_node) {
        row_str = `{-- ${row_str} --}{>>[Chg:${del_node.getAttribute("w:id")} delete] ${del_node.getAttribute("w:author") || "Unknown"}<<}`;
      }
    }
    rows_text.push(row_str);
    local_cursor = row_start + row_str.length;
    if (geometry) {
      geometry.rows.push({
        start: row_start,
        end: local_cursor,
        cells: [...cell_texts]
      });
    }
    rows_processed++;
    if (rows_processed === 1) {
      const num_cols = cell_texts.length;
      if (num_cols > 0) {
        const divider_str = Array(num_cols).fill("---").join(" | ");
        rows_text.push(divider_str);
        local_cursor += 1 + divider_str.length;
      }
    }
  }
  return rows_text.join("\n");
}
function build_paragraph_text(paragraph, comments_map, cleanView, style_cache, default_pstyle, sdtInfos) {
  const parts = [];
  const active_ins = /* @__PURE__ */ Object.create(null);
  const active_del = /* @__PURE__ */ Object.create(null);
  const active_comments = /* @__PURE__ */ new Set();
  const active_fmt = /* @__PURE__ */ Object.create(null);
  const deferred_meta_states = [];
  let pending_meta_block = null;
  let pending_text = "";
  let current_wrappers = ["", ""];
  let current_style = ["", ""];
  const items = Array.from(iter_paragraph_content(paragraph, sdtInfos));
  const is_heading = is_heading_paragraph(
    paragraph,
    style_cache,
    default_pstyle
  );
  const native_heading = is_native_heading(
    paragraph,
    style_cache,
    default_pstyle
  );
  let leading_strip_active = is_heading;
  const flushPending = () => {
    if (pending_text) {
      parts.push(`${current_wrappers[0]}${pending_text}${current_wrappers[1]}`);
      pending_text = "";
      current_wrappers = ["", ""];
      current_style = ["", ""];
    }
  };
  for (let i2 = 0; i2 < items.length; i2++) {
    const item = items[i2];
    if (item instanceof Run) {
      const [prefix, suffix] = get_run_style_markers(item, native_heading);
      const text = get_run_text(item);
      if (cleanView && Object.keys(active_del).length > 0) continue;
      if (leading_strip_active) {
        if (!text || !text.trim()) continue;
        leading_strip_active = false;
      }
      const seg = apply_formatting_to_segments(text, prefix, suffix);
      if (seg) {
        const new_wrappers = cleanView ? ["", ""] : _get_wrappers(active_ins, active_del, active_comments, active_fmt);
        const new_style = [prefix, suffix];
        if (pending_text && new_wrappers[0] === current_wrappers[0] && new_wrappers[1] === current_wrappers[1]) {
          const escaped_prefix = new_style[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          const lead_match = new_style[0] !== "" || new_style[1] !== "" ? seg.match(new RegExp("^(\\s*)" + escaped_prefix)) : null;
          let trailing_ws = "";
          for (let k = pending_text.length - 1; k >= 0; k--) {
            const ch = pending_text[k];
            if (/\s/.test(ch)) trailing_ws = ch + trailing_ws;
            else break;
          }
          const pending_without_ws = trailing_ws ? pending_text.slice(0, -trailing_ws.length) : pending_text;
          if (new_style[0] === current_style[0] && new_style[1] === current_style[1] && !(current_style[0] === "" && current_style[1] === "") && pending_without_ws.endsWith(current_style[1]) && lead_match !== null) {
            pending_text = pending_without_ws.slice(0, -current_style[1].length) + trailing_ws + lead_match[1] + seg.slice(lead_match[0].length);
          } else {
            pending_text += seg;
          }
          current_style = new_style;
        } else {
          flushPending();
          pending_text = seg;
          current_wrappers = new_wrappers;
          current_style = new_style;
        }
        if (!cleanView) {
          const has_meta = Object.keys(active_ins).length > 0 || Object.keys(active_del).length > 0 || active_comments.size > 0 || Object.keys(active_fmt).length > 0;
          if (has_meta) {
            deferred_meta_states.push([
              { ...active_ins },
              { ...active_del },
              new Set(active_comments),
              { ...active_fmt }
            ]);
          }
          let should_defer = false;
          const has_any_meta = Object.keys(active_ins).length > 0 || Object.keys(active_del).length > 0 || Object.keys(active_fmt).length > 0 || active_comments.size > 0;
          if (has_any_meta) {
            let j = i2 + 1;
            let next_has_meta = false;
            let temp_ins = Object.keys(active_ins).length;
            let temp_del = Object.keys(active_del).length;
            let temp_fmt = Object.keys(active_fmt).length;
            const temp_comments = new Set(active_comments);
            while (j < items.length) {
              const next_item = items[j];
              if (next_item instanceof Run) {
                if (!get_run_text(next_item)) {
                  j++;
                  continue;
                }
                if (temp_ins > 0 || temp_del > 0 || temp_fmt > 0 || temp_comments.size > 0)
                  next_has_meta = true;
                break;
              } else {
                const ev = next_item;
                if (ev.type === "ins_start") temp_ins++;
                else if (ev.type === "ins_end")
                  temp_ins = Math.max(0, temp_ins - 1);
                else if (ev.type === "del_start") temp_del++;
                else if (ev.type === "del_end")
                  temp_del = Math.max(0, temp_del - 1);
                else if (ev.type === "fmt_start") temp_fmt++;
                else if (ev.type === "fmt_end")
                  temp_fmt = Math.max(0, temp_fmt - 1);
                else if (ev.type === "start") temp_comments.add(ev.id);
                else if (ev.type === "end") temp_comments.delete(ev.id);
              }
              j++;
            }
            if (next_has_meta) should_defer = true;
          }
          if (!should_defer && deferred_meta_states.length > 0) {
            const meta_block = _build_merged_meta_block(
              deferred_meta_states,
              comments_map
            );
            if (meta_block) {
              if (nextClosesCheckbox(items, i2)) {
                pending_meta_block = meta_block;
              } else {
                flushPending();
                parts.push(`{>>${meta_block}<<}`);
              }
            }
            deferred_meta_states.length = 0;
          }
        }
      }
    } else if (isSdtEvent(item)) {
      leading_strip_active = false;
      const info = item.info;
      if (CHECKBOX_CHROME_EVENTS.includes(item.type)) {
        if (cleanView && Object.keys(active_del).length > 0) continue;
        const chrome = item.type === "checkbox_start" ? CHECKBOX_OPEN : item.type === "checkbox_end" ? CHECKBOX_CLOSE : (
          // Fallback only - the mark is normally a real run emitted by
          // the traversal, arriving through the Run branch.
          checkboxMark(info)
        );
        const new_wrappers = cleanView ? ["", ""] : _get_wrappers(active_ins, active_del, active_comments, active_fmt);
        if (pending_text && (new_wrappers[0] !== current_wrappers[0] || new_wrappers[1] !== current_wrappers[1])) {
          parts.push(`${current_wrappers[0]}${pending_text}${current_wrappers[1]}`);
          pending_text = "";
        }
        if (!pending_text) current_wrappers = new_wrappers;
        pending_text += chrome;
        current_style = ["", ""];
        if (item.type === "checkbox_end" && pending_meta_block) {
          parts.push(`${current_wrappers[0]}${pending_text}${current_wrappers[1]}`);
          pending_text = "";
          current_wrappers = ["", ""];
          parts.push(`{>>${pending_meta_block}<<}`);
          pending_meta_block = null;
        }
        continue;
      }
      flushPending();
      if (item.type === "sdt_start") {
        parts.push(openToken(info));
        if (!cleanView && info.showingPlaceholder && info.placeholderText) {
          parts.push(`{>>placeholder: ${info.placeholderText}<<}`);
        }
      } else {
        parts.push(closeToken(info));
      }
    } else {
      const ev = item;
      leading_strip_active = false;
      if (![
        "ins_start",
        "ins_end",
        "del_start",
        "del_end",
        "fmt_start",
        "fmt_end"
      ].includes(ev.type)) {
        flushPending();
      }
      if (ev.type === "start") active_comments.add(ev.id);
      else if (ev.type === "end") active_comments.delete(ev.id);
      else if (ev.type === "ins_start") active_ins[ev.id] = ev;
      else if (ev.type === "ins_end") delete active_ins[ev.id];
      else if (ev.type === "del_start") active_del[ev.id] = ev;
      else if (ev.type === "del_end") delete active_del[ev.id];
      else if (ev.type === "fmt_start") active_fmt[ev.id] = ev;
      else if (ev.type === "fmt_end") delete active_fmt[ev.id];
      else if (ev.type === "image") {
        if (!(cleanView && Object.keys(active_del).length > 0)) {
          const alt = (ev.date || "image").replace(/\]/g, ")").replace(/\n/g, " ");
          parts.push(`![${alt}](docx-image:${ev.id})`);
        }
      } else if (ev.type === "footnote" || ev.type === "endnote") {
        flushPending();
        parts.push(`[^${ev.type === "footnote" ? "fn" : "en"}-${ev.id}]`);
      } else if (ev.type === "hyperlink_start") {
        flushPending();
        parts.push("[");
      } else if (ev.type === "hyperlink_end") {
        flushPending();
        parts.push(`](${ev.date})`);
      } else if (ev.type === "xref_start") {
        flushPending();
        parts.push("[~");
      } else if (ev.type === "xref_end") {
        flushPending();
        parts.push(`~](#${ev.id})`);
      } else if (ev.type === "bookmark") {
        flushPending();
        parts.push(`{#${ev.id}}`);
      }
    }
  }
  flushPending();
  if (deferred_meta_states.length > 0) {
    const meta_block = _build_merged_meta_block(
      deferred_meta_states,
      comments_map
    );
    if (meta_block) parts.push(`{>>${meta_block}<<}`);
  }
  return parts.join("");
}
function _get_wrappers(ins, del, comments, fmt) {
  if (Object.keys(del).length > 0) return ["{--", "--}"];
  if (Object.keys(ins).length > 0) return ["{++", "++}"];
  if (comments.size > 0 || Object.keys(fmt).length > 0) return ["{==", "==}"];
  return ["", ""];
}
function _build_merged_meta_block(states_list, comments_map) {
  const change_lines = [];
  const comment_lines = [];
  const seen_sigs = /* @__PURE__ */ new Set();
  const pair_map = compute_change_pair_map(states_list);
  const pairSuffix = (uid) => pair_map[uid] ? ` (pairs with ${pair_map[uid]})` : "";
  for (const [ins_map, del_map, comments_set, fmt_map] of states_list) {
    let render_comment2 = function(cid) {
      if (!comments_map[cid]) return;
      const sig = `Com:${cid}`;
      if (seen_sigs.has(sig)) return;
      const data = comments_map[cid];
      let header = `[${sig}] ${data.author}`;
      if (data.date) header += ` @ ${data.date}`;
      if (data.resolved) header += `(RESOLVED)`;
      comment_lines.push(`${header}: ${escape_critic_tokens(data.text)}`);
      seen_sigs.add(sig);
      if (children_map[cid]) {
        const children = children_map[cid].sort(
          (a, b) => (comments_map[a]?.date || "").localeCompare(
            comments_map[b]?.date || ""
          )
        );
        for (const child_id of children) {
          render_comment2(child_id);
        }
      }
    };
    var render_comment = render_comment2;
    for (const [uid, meta] of Object.entries(
      ins_map
    )) {
      const sig = `Chg:${uid}`;
      if (!seen_sigs.has(sig)) {
        change_lines.push(
          `[${sig} insert] ${meta.author || "Unknown"}${pairSuffix(uid)}`
        );
        seen_sigs.add(sig);
      }
    }
    for (const [uid, meta] of Object.entries(
      del_map
    )) {
      const sig = `Chg:${uid}`;
      if (!seen_sigs.has(sig)) {
        change_lines.push(
          `[${sig} delete] ${meta.author || "Unknown"}${pairSuffix(uid)}`
        );
        seen_sigs.add(sig);
      }
    }
    for (const [uid, meta] of Object.entries(
      fmt_map
    )) {
      const sig = `Chg:${uid}`;
      if (!seen_sigs.has(sig)) {
        change_lines.push(`[${sig} format] ${meta.author || "Unknown"}`);
        seen_sigs.add(sig);
      }
    }
    const children_map = {};
    for (const [c_id, data] of Object.entries(
      comments_map
    )) {
      const p_id = data.parent_id;
      if (p_id) {
        if (!children_map[p_id]) children_map[p_id] = [];
        children_map[p_id].push(c_id);
      }
    }
    const sorted_ids = Array.from(comments_set).sort();
    for (const c_id of sorted_ids) {
      render_comment2(c_id);
    }
  }
  return [...change_lines, ...comment_lines].join("\n");
}
function clean_breadcrumb(raw) {
  return raw.replace(/\{--.*?--\}/g, "").replace(/\{\+\+(.*?)\+\+\}/g, "$1").replace(/\{==(.*?)==\}/g, "$1").replace(/\{>>.*?<<\}/g, "").replace(/\{(?:>>|--).*$/g, "").replace(/\{\+\+|\{==|--\}|\+\+\}|<<\}|==\}/g, "").replace(/\*\*|__|[*_]/g, "").replace(/\{#[^}]+\}/g, "").trim();
}
function offset_to_page(offset, body_page_offsets) {
  if (!body_page_offsets || body_page_offsets.length === 0) return 1;
  let page = 1;
  for (let i2 = 0; i2 < body_page_offsets.length; i2++) {
    if (offset >= body_page_offsets[i2]) page = i2 + 1;
    else break;
  }
  return page;
}
var PREVIEW_CAP = 80;
var PROTECTION_WORDS = {
  readOnly: "read-only",
  forms: "fill-in-forms only",
  comments: "comments only",
  trackedChanges: "tracked-changes only"
};
var CLASS_WORDS = { "repeating-item": "item" };
var CONTAINER_CLASSES = /* @__PURE__ */ new Set([
  "group",
  "repeating",
  "repeating-item"
]);
function protectionLabel(p) {
  if (p.edit === null) return "none";
  const word = PROTECTION_WORDS[p.edit] ?? p.edit;
  return p.enforced ? `${word} (enforced)` : word;
}
var ANCHOR_SCAN_RE = /\{#(\/?)cc:(\d+)(?: [^}]*)?\}/g;
function scanAnchors(rawText) {
  const opens = /* @__PURE__ */ new Map();
  const closes = /* @__PURE__ */ new Map();
  ANCHOR_SCAN_RE.lastIndex = 0;
  let m;
  while ((m = ANCHOR_SCAN_RE.exec(rawText)) !== null) {
    const ordinal = Number(m[2]);
    if (m[1]) {
      if (!closes.has(ordinal)) closes.set(ordinal, m.index);
    } else if (!opens.has(ordinal)) {
      opens.set(ordinal, [m.index, m.index + m[0].length]);
    }
  }
  const bounds = /* @__PURE__ */ new Map();
  for (const [ordinal, [openStart, openEnd]] of opens) {
    const close = closes.get(ordinal);
    if (close !== void 0 && close >= openEnd)
      bounds.set(ordinal, [openStart, openEnd, close]);
  }
  return bounds;
}
var HeadingIndex = class {
  starts = [];
  paths = [];
  constructor(text) {
    const stack = [];
    let offset = 0;
    for (const line of text.split("\n")) {
      const m = line.match(/^(#{1,6})\s+(.*)/);
      if (m) {
        const level = m[1].length;
        let heading = clean_breadcrumb(m[2]);
        if (heading.length > 80) heading = heading.slice(0, 80) + "...";
        while (stack.length > 0 && stack[stack.length - 1].level >= level)
          stack.pop();
        const path = (stack.length > 0 ? stack[stack.length - 1].path : []).concat([
          heading
        ]);
        stack.push({ level, path });
        this.starts.push(offset);
        this.paths.push(path.join(" > "));
      }
      offset += line.length + 1;
    }
  }
  pathAt(offset) {
    if (this.starts.length === 0) return "";
    let lo = 0;
    let hi = this.starts.length - 1;
    let found = -1;
    while (lo <= hi) {
      const mid = lo + hi >> 1;
      if (this.starts[mid] <= offset) {
        found = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return found >= 0 ? this.paths[found] : "";
  }
};
function preview(text, cap = PREVIEW_CAP) {
  const collapsed = clean_breadcrumb(text).replace(/\s+/g, " ").trim();
  return collapsed.length > cap ? collapsed.slice(0, cap) + "\u2026" : collapsed;
}
function childElements(parent) {
  if (!parent) return [];
  const out = [];
  for (let n = parent.firstChild; n; n = n.nextSibling) {
    if (n.nodeType === 1) out.push(n);
  }
  return out;
}
function tagOf(el) {
  return el?.tagName ?? el?.nodeName ?? "";
}
function blockChildren(sdtElement) {
  const content = findChild(sdtElement, QN_W_SDTCONTENT);
  if (!content) return [];
  return childElements(content).filter((c) => {
    const t = tagOf(c);
    return t === "w:p" || t === "w:tbl";
  });
}
function directChildSdts(sdtElement) {
  const content = findChild(sdtElement, QN_W_SDTCONTENT);
  if (!content) return [];
  return childElements(content).filter((c) => tagOf(c) === QN_W_SDT);
}
function nestedSdtCount(sdtElement) {
  const content = findChild(sdtElement, QN_W_SDTCONTENT);
  if (!content) return 0;
  return findAllDescendants(content, QN_W_SDT).length;
}
function plural(count, word) {
  return count === 1 ? `${count} ${word}` : `${count} ${word}s`;
}
function extentFor(info) {
  if (info.cls === "group") {
    return `wraps ${plural(blockChildren(info.element).length, "block")}, ${plural(
      nestedSdtCount(info.element),
      "nested field"
    )}`;
  }
  if (info.cls === "repeating") {
    return plural(directChildSdts(info.element).length, "item");
  }
  if (info.cls === "repeating-item") {
    return `wraps ${plural(blockChildren(info.element).length, "block")}`;
  }
  return null;
}
function containerKind(info) {
  const content = findChild(info.element, QN_W_SDTCONTENT);
  if (!content) return null;
  const first = childElements(content)[0];
  if (!first) return null;
  const t = tagOf(first);
  if (t === "w:tr") return "table row";
  if (t === "w:tc") return "table cell";
  return null;
}
function statesFor(info, empty) {
  const states = [];
  if (empty) states.push("EMPTY");
  if (info.contentLocked) states.push("LOCKED (contents)");
  else if (info.cls === "group") states.push("LOCKED (group)");
  else if (info.deleteLocked) states.push("LOCKED (no-delete)");
  if (info.bound) states.push(`BOUND \u2192 ${info.bindingXpath ?? ""}`.trimEnd());
  if (info.temporary) states.push("TEMPORARY");
  return states;
}
function hasText(sdtElement) {
  const content = findChild(sdtElement, QN_W_SDTCONTENT);
  if (!content) return false;
  return findAllDescendants(content, "w:t").some(
    (t) => (t.textContent ?? "").trim().length > 0
  );
}
function fieldSummary(doc) {
  const infos = assignOrdinals(
    Array.from(iter_document_parts_with_kind(doc)).map(
      ([part]) => partElement(part)
    )
  );
  let total = 0;
  let empty = 0;
  let locked = 0;
  let bound = 0;
  for (const info of infos.values()) {
    total += 1;
    if (CONTAINER_CLASSES.has(info.cls) || info.cls === "checkbox") {
    } else if (info.showingPlaceholder || !hasText(info.element)) {
      empty += 1;
    }
    if (info.cls === "group" || info.contentLocked) locked += 1;
    if (info.bound) bound += 1;
  }
  return [total, empty, locked, bound];
}
function collectFields(doc, rawText, pageOffsets) {
  const infos = assignOrdinals(
    Array.from(iter_document_parts_with_kind(doc)).map(
      ([part]) => partElement(part)
    )
  );
  const ordered = Array.from(infos.values()).sort((a, b) => a.ordinal - b.ordinal);
  const parentOrdinal = (info) => {
    let node = info.element?.parentNode ?? null;
    while (node) {
      if (tagOf(node) === QN_W_SDT) {
        const parent = infos.get(node);
        if (parent) return parent.ordinal;
      }
      node = node.parentNode ?? null;
    }
    return null;
  };
  const anchors = scanAnchors(rawText);
  const headings = new HeadingIndex(rawText);
  const entries = [];
  let lastKnownOffset = 0;
  for (const info of ordered) {
    const bounds = anchors.get(info.ordinal);
    if (bounds) lastKnownOffset = bounds[0];
    const offset = lastKnownOffset;
    const page = pageOffsets ? offset_to_page(offset, pageOffsets) : 1;
    const crumb = headings.pathAt(offset);
    let value = null;
    let checkboxState = null;
    let placeholder = null;
    let empty = info.showingPlaceholder;
    if (info.cls === "checkbox") {
      checkboxState = info.checked ? "checked" : "unchecked";
    } else if (CONTAINER_CLASSES.has(info.cls)) {
    } else if (bounds) {
      const p = preview(rawText.slice(bounds[1], bounds[2]));
      if (p) value = p;
      else empty = true;
    }
    if (empty && info.placeholderText) placeholder = preview(info.placeholderText);
    entries.push({
      ordinal: info.ordinal,
      cls_word: CLASS_WORDS[info.cls] ?? info.cls,
      alias: info.alias,
      tag: info.tag,
      page,
      heading_path: crumb,
      container_kind: containerKind(info),
      parent_ordinal: parentOrdinal(info),
      states: statesFor(info, empty),
      value,
      checkbox_state: checkboxState,
      placeholder,
      options: info.options.map(([display]) => display),
      date_format: info.dateFormat,
      extent: extentFor(info),
      empty,
      locked: info.cls === "group" || info.contentLocked,
      bound: info.bound
    });
  }
  return entries;
}
function summaryText(counts) {
  const [total, empty, locked, bound] = counts;
  if (total === 0) return "no content controls";
  return `${total} content controls \u2014 ${empty} empty \xB7 ${locked} locked \xB7 ${bound} bound`;
}
function renderAppendixSection(counts, protection, hint = "") {
  if (counts[0] === 0 && protection.edit === null) return [];
  const lines = [
    "## Content Controls",
    "",
    `Protection: ${protectionLabel(protection)} \xB7 ${summaryText(counts)}`
  ];
  if (hint) lines.push(hint);
  return lines;
}
var FieldResolutionError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "FieldResolutionError";
  }
};
var FIELD_SUGGESTION_CAP = 30;
function availableSummary(entries) {
  if (!entries.length) return "This document has no content controls.";
  const names = [];
  for (const entry of entries) {
    for (const name of [entry.tag, entry.alias]) {
      if (name && !names.includes(name)) names.push(name);
    }
  }
  const shown = names.slice(0, FIELD_SUGGESTION_CAP);
  const tail = names.length > shown.length ? ` (+${names.length - shown.length} more)` : "";
  if (!shown.length) {
    const max2 = Math.max(...entries.map((e) => e.ordinal));
    return `This document's ${entries.length} controls have no tags or aliases; target them by id, CC:1 .. CC:${max2}. Run read_docx with mode='fields' for the list.`;
  }
  return "Available: " + shown.join(", ") + tail + ". Run read_docx with mode='fields' for the full list with ids.";
}
function resolveField(entries, field, matchMode = "strict") {
  if (!field || !field.trim()) {
    throw new FieldResolutionError(
      "set_field requires 'field': the 'CC:<N>' id, tag, or alias of the control to fill. Run read_docx with mode='fields' to list them."
    );
  }
  const m = /^CC:(\d+)$/.exec(field.trim());
  if (m) {
    const ordinal = Number(m[1]);
    const byOrdinal = entries.filter((e) => e.ordinal === ordinal);
    if (byOrdinal.length) return byOrdinal;
    throw new FieldResolutionError(
      `No content control with id 'CC:${ordinal}'. ${availableSummary(entries)}`
    );
  }
  let hits = entries.filter((e) => e.tag === field);
  if (!hits.length) hits = entries.filter((e) => e.alias === field);
  if (!hits.length) {
    throw new FieldResolutionError(
      `No content control matches field '${field}'. ${availableSummary(entries)}`
    );
  }
  if (hits.length === 1 || matchMode === "all") return [...hits];
  if (matchMode === "first") return [hits[0]];
  const ids = hits.map((e) => `CC:${e.ordinal}`).join(", ");
  throw new FieldResolutionError(
    `Field '${field}' matches ${hits.length} controls (${ids}). Target one by its 'CC:<N>' id, or set match_mode='first' to take the first or match_mode='all' to fill every occurrence.`
  );
}
function childrenOf(el) {
  const out = [];
  const nodes = el?.childNodes;
  if (!nodes) return out;
  for (let i2 = 0; i2 < nodes.length; i2++) {
    if (nodes[i2].nodeType === 1) out.push(nodes[i2]);
  }
  return out;
}
function findChild3(parent, tagName) {
  for (const child of childrenOf(parent)) {
    if (child.tagName === tagName) return child;
  }
  return null;
}
function descendants(el, tagName) {
  if (!el?.getElementsByTagName) return [];
  return Array.from(el.getElementsByTagName(tagName));
}
function sdtContent(sdt) {
  return findChild3(sdt, "w:sdtContent");
}
function sdtPr(sdt) {
  return findChild3(sdt, "w:sdtPr");
}
function contentRuns(sdt) {
  const content = sdtContent(sdt);
  return content ? descendants(content, "w:r") : [];
}
function clearPlaceholder(info) {
  const pr = sdtPr(info.element);
  if (!pr) return false;
  const flag = findChild3(pr, "w:showingPlcHdr");
  if (!flag) return false;
  pr.removeChild(flag);
  const content = sdtContent(info.element);
  if (content) {
    for (const run of descendants(content, "w:r")) {
      run.parentNode?.removeChild(run);
    }
  }
  return true;
}
function unwrapSdt(sdt) {
  const content = sdtContent(sdt);
  const parent = sdt.parentNode;
  if (!content || !parent) return false;
  for (const child of childrenOf(content)) {
    parent.insertBefore(child, sdt);
  }
  parent.removeChild(sdt);
  return true;
}
var VALUE_BEARING = /* @__PURE__ */ new Set(["text", "richtext", "dropdown", "combobox", "date", "checkbox"]);
var NON_VALUE_ADVICE = {
  group: "Edit the fields nested inside it individually - each has its own CC: id.",
  repeating: "Fill the fields inside a specific item instead; repeating-section operations (add/remove item) are not supported in v1.",
  "repeating-item": "Fill the fields inside the item instead; repeating-section operations (add/remove item) are not supported in v1.",
  picture: "Picture controls hold an image, which set_field cannot write.",
  "building-block": "Building-block galleries insert document parts, not text."
};
function isMultiline(info) {
  const pr = sdtPr(info.element);
  if (!pr) return false;
  const textEl = findChild3(pr, "w:text");
  if (!textEl) return false;
  const v = textEl.getAttribute("w:multiLine");
  return v !== null && v !== "" && !["0", "false", "off"].includes(String(v).toLowerCase());
}
function refuseClass(cls, ordinal) {
  if (VALUE_BEARING.has(cls)) return null;
  const advice = NON_VALUE_ADVICE[cls] ?? "set_field fills value-bearing fields only.";
  return `CC:${ordinal} is a ${cls} and is not a value-bearing field. ${advice} set_field fills text, rich-text, dropdown, combobox, date and checkbox controls.`;
}
function refuseValue(info, ordinal, value) {
  if (info.cls === "dropdown") {
    const [, err2] = resolveOption(info, value);
    return err2 ? `CC:${ordinal}: ${err2}` : null;
  }
  if (info.cls === "date") {
    if (parseIsoDate(value) === null) {
      return `CC:${ordinal} is a date control; '${value}' is not a date. Use the canonical YYYY-MM-DD form (e.g. 2026-03-01).`;
    }
    return null;
  }
  if (info.cls !== "text") return null;
  if (value.includes("\n\n")) {
    return `CC:${ordinal} is a plain-text control and cannot hold paragraphs. Remove the blank line, or use a rich-text control for multi-paragraph content.`;
  }
  if (value.includes("\n") && !isMultiline(info)) {
    return `CC:${ordinal} is a single-line plain-text control and cannot hold a line break. Remove the newline, or set the control's multiLine property in Word.`;
  }
  return null;
}
var TRUTHY = /* @__PURE__ */ new Set(["true", "x", "[x]", "checked", "1", "yes", "on"]);
var FALSY = /* @__PURE__ */ new Set(["false", "[ ]", "[]", "unchecked", "0", "no", "off", ""]);
function parseCheckboxValue(value) {
  const v = value.trim().toLowerCase();
  if (TRUTHY.has(v)) return true;
  if (FALSY.has(v)) return false;
  return null;
}
function checkboxGlyph(info, checked) {
  const fallback = checked ? ["\u2612", null] : ["\u2610", null];
  const pr = sdtPr(info.element);
  if (!pr) return fallback;
  const checkbox = findChild3(pr, "w14:checkbox");
  if (!checkbox) return fallback;
  const state = findChild3(checkbox, checked ? "w14:checkedState" : "w14:uncheckedState");
  if (!state) return fallback;
  const raw = state.getAttribute("w14:val");
  const font = state.getAttribute("w14:font");
  const char = raw ? String.fromCodePoint(parseInt(raw, 16)) : fallback[0];
  return [char, font || null];
}
function setCheckboxChecked(info, checked) {
  const pr = sdtPr(info.element);
  if (!pr) return;
  const checkbox = findChild3(pr, "w14:checkbox");
  if (!checkbox) return;
  let node = findChild3(checkbox, "w14:checked");
  if (!node) {
    node = checkbox.ownerDocument.createElement("w14:checked");
    checkbox.appendChild(node);
  }
  node.setAttribute("w14:val", checked ? "1" : "0");
}
function glyphRun(info) {
  const runs = contentRuns(info.element);
  return runs.length ? runs[0] : null;
}
function resolveOption(info, value) {
  const options = info.options ?? [];
  if (!options.length) return [value, null];
  for (const [display] of options) {
    if (display === value) return [display, null];
  }
  for (const [display, val2] of options) {
    if (val2 && val2 === value) return [display, null];
  }
  if (info.cls === "combobox") {
    return [value, null];
  }
  const listed = options.map(([display]) => display).join(" | ");
  return [null, `'${value}' is not one of this dropdown's options. Choose one of: ${listed}.`];
}
function optionIsListed(info, value) {
  return (info.options ?? []).some(([display, val2]) => display === value || !!val2 && val2 === value);
}
function setDropdownLastValue(info, displayText) {
  const pr = sdtPr(info.element);
  if (!pr) return;
  for (const name of ["w:dropDownList", "w:comboBox"]) {
    const node = findChild3(pr, name);
    if (node) {
      node.setAttribute("w:lastValue", displayText);
      return;
    }
  }
}
var SUPPORTED_DATE_RUNS = /* @__PURE__ */ new Set(["yyyy", "MM", "M", "dd", "d"]);
function parseIsoDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const probe = new Date(Date.UTC(y, mo - 1, d));
  if (probe.getUTCFullYear() !== y || probe.getUTCMonth() !== mo - 1 || probe.getUTCDate() !== d) {
    return null;
  }
  return [y, mo, d];
}
var pad = (n, width) => String(n).padStart(width, "0");
function renderDate(parts, dateFormat) {
  const [y, mo, d] = parts;
  const iso = `${pad(y, 4)}-${pad(mo, 2)}-${pad(d, 2)}`;
  if (!dateFormat) return [iso, false];
  const runs = dateFormat.match(/[A-Za-z]+/g) ?? [];
  if (!runs.length || runs.some((run) => !SUPPORTED_DATE_RUNS.has(run))) {
    return [iso, true];
  }
  const values = {
    yyyy: pad(y, 4),
    MM: pad(mo, 2),
    M: String(mo),
    dd: pad(d, 2),
    d: String(d)
  };
  return [dateFormat.replace(/[A-Za-z]+/g, (run) => values[run]), false];
}
function setFullDate(info, parts) {
  const pr = sdtPr(info.element);
  if (!pr) return;
  const node = findChild3(pr, "w:date");
  if (!node) return;
  const [y, mo, d] = parts;
  node.setAttribute("w:fullDate", `${pad(y, 4)}-${pad(mo, 2)}-${pad(d, 2)}T00:00:00Z`);
}
var DS_ITEM_ID_ATTRS = ["ds:itemID", "itemID"];
function digitsOf(partname) {
  const file = partname.split("/").pop() ?? "";
  return file.replace(/\D/g, "");
}
var WELL_KNOWN_STORE_PARTS = {
  "6c3c8bc8-f283-45ae-878a-bab7291924a1": "docProps/core.xml",
  "6668398d-a668-4e3e-a5eb-62b293d839f1": "docProps/app.xml",
  "55af091b-3c7a-41e3-b477-f2fdaa23cfda": "docProps/custom.xml"
};
function findBoundStore(doc, storeItemId) {
  if (!storeItemId) return null;
  const want = storeItemId.replace(/[{}]/g, "").toLowerCase();
  const parts = doc?.part?.package?.parts ?? [];
  const wellKnown = WELL_KNOWN_STORE_PARTS[want];
  if (wellKnown) {
    const hit = parts.find((p) => {
      const name = String(p.partname).replace(/^\//, "");
      return name === wellKnown;
    });
    return hit ?? null;
  }
  const props = parts.filter((p) => String(p.partname).includes("/customXml/itemProps"));
  const items = parts.filter(
    (p) => String(p.partname).includes("/customXml/item") && !String(p.partname).includes("itemProps")
  );
  for (const propPart of props) {
    const root = propPart._element;
    if (!root) continue;
    let itemId = null;
    for (const attr of DS_ITEM_ID_ATTRS) {
      const v = root.getAttribute?.(attr);
      if (v) {
        itemId = v;
        break;
      }
    }
    if (!itemId || itemId.replace(/[{}]/g, "").toLowerCase() !== want) continue;
    const want_digits = digitsOf(String(propPart.partname));
    const match = items.find((p) => digitsOf(String(p.partname)) === want_digits);
    if (match) return match;
  }
  return null;
}
function namespaceUriOf(el) {
  const name = el?.tagName ?? el?.nodeName ?? "";
  const colon = name.indexOf(":");
  const attr = colon === -1 ? "xmlns" : `xmlns:${name.slice(0, colon)}`;
  for (let node = el; node && node.nodeType === 1; node = node.parentNode) {
    const uri = node.getAttribute?.(attr);
    if (uri) return uri;
  }
  return null;
}
function parsePrefixMappings(raw) {
  const out = {};
  if (!raw) return out;
  const re = /xmlns:([\w.-]+)\s*=\s*['"]([^'"]*)['"]/g;
  let m;
  while ((m = re.exec(raw)) !== null) out[m[1]] = m[2];
  return out;
}
function resolveBindingPath(root, xpath, prefixMappings) {
  const steps = xpath.split("/").filter((s) => s.length > 0);
  if (!steps.length) return null;
  const prefixes = parsePrefixMappings(prefixMappings);
  const localOf = (n) => n?.split(":").pop();
  let node = null;
  for (let i2 = 0; i2 < steps.length; i2++) {
    const m = /^([A-Za-z_][\w.-]*(?::[A-Za-z_][\w.-]*)?)(?:\[(\d+)\])?$/.exec(steps[i2]);
    if (!m) return null;
    const name = m[1];
    const index = m[2] ? Number(m[2]) : 1;
    const colon = name.lastIndexOf(":");
    const local = colon === -1 ? name : name.slice(colon + 1);
    const wantUri = colon === -1 ? void 0 : prefixes[name.slice(0, colon)];
    if (i2 === 0) {
      const rootName = root.tagName ?? root.nodeName;
      if (localOf(rootName) !== local) return null;
      if (index !== 1) return null;
      node = root;
      continue;
    }
    let matches = childrenOf(node).filter((c) => localOf(c.tagName ?? c.nodeName) === local);
    if (wantUri) {
      const exact = matches.filter((c) => namespaceUriOf(c) === wantUri);
      if (exact.length) matches = exact;
    }
    if (matches.length < index) return null;
    node = matches[index - 1];
  }
  return node;
}
function writeBoundValue(part, xpath, value, prefixMappings) {
  if (!xpath || !part?._element) return false;
  const node = resolveBindingPath(part._element, xpath, prefixMappings);
  if (!node) return false;
  for (const child of Array.from(node.childNodes ?? [])) {
    node.removeChild(child);
  }
  node.appendChild(node.ownerDocument.createTextNode(value));
  return true;
}
var GUARD_MESSAGE_CAP = 70 * 4;
var PREVIEW_CONTEXT_CHARS = 30;
function getNextElement(el) {
  let next = el.nextSibling;
  while (next) {
    if (next.nodeType === 1) return next;
    next = next.nextSibling;
  }
  return null;
}
function getPreviousElement(el) {
  let prev = el.previousSibling;
  while (prev) {
    if (prev.nodeType === 1) return prev;
    prev = prev.previousSibling;
  }
  return null;
}
function insertAfter(newNode, refNode) {
  if (refNode.parentNode) {
    refNode.parentNode.insertBefore(newNode, refNode.nextSibling);
  }
}
function takeSnapshot(doc) {
  const parts = [...doc.pkg.parts];
  const unzipped = { ...doc.pkg.unzipped };
  const rels = /* @__PURE__ */ new Map();
  const elements = /* @__PURE__ */ new Map();
  const blobRestores = /* @__PURE__ */ new Set();
  for (const part of parts) {
    rels.set(part, new Map(part.rels));
    if (!part._element) continue;
    const od = part._element.ownerDocument;
    if (od && isPartClean(od) && typeof part.blob === "string") {
      blobRestores.add(part);
    } else {
      elements.set(part, part._element.cloneNode(true));
    }
  }
  return { parts, unzipped, rels, elements, blobRestores };
}
function restoreSnapshot(doc, snapshot) {
  doc.pkg.parts = [...snapshot.parts];
  for (const key of Object.keys(doc.pkg.unzipped)) {
    delete doc.pkg.unzipped[key];
  }
  for (const [key, val2] of Object.entries(snapshot.unzipped)) {
    doc.pkg.unzipped[key] = val2;
  }
  for (const part of snapshot.parts) {
    part.rels = new Map(snapshot.rels.get(part));
    if (snapshot.blobRestores && snapshot.blobRestores.has(part)) {
      const parsed = parseXml(part.blob);
      markPartClean(parsed);
      part._element = parsed.documentElement;
      continue;
    }
    const originalEl = snapshot.elements.get(part);
    if (originalEl && part._element) {
      const xmlDoc = part._element.ownerDocument;
      if (xmlDoc && xmlDoc.documentElement) {
        xmlDoc.replaceChild(originalEl, xmlDoc.documentElement);
      }
      part._element = originalEl;
    }
  }
}
function stripMatchingHeadingHashes(target, newText) {
  if (!target || !newText) return [target, newText];
  if (newText.includes("\n")) return [target, newText];
  const targetMatch = target.match(/^(#+)\s+/);
  const newMatch = newText.match(/^(#+)\s+/);
  if (targetMatch && newMatch && targetMatch[1] === newMatch[1]) {
    const hashes = targetMatch[1];
    const targetClean = target.substring(hashes.length).trimStart();
    const newClean = newText.substring(hashes.length).trimStart();
    return [targetClean, newClean];
  }
  return [target, newText];
}
function extract_failed_indices(errors) {
  const pattern = /^-\s*(?:Action|Edit|Note: Action)\s+(\d+)\b/i;
  const failed = [];
  for (const err2 of errors) {
    const first_line = err2 ? err2.split("\n")[0] : "";
    const m = pattern.exec(first_line);
    if (m) {
      const idx = parseInt(m[1], 10) - 1;
      const parts = err2.split("Failed: ");
      const reason = parts.length > 1 ? parts.slice(1).join("Failed: ").trim() : err2.trim();
      failed.push([idx, reason]);
    } else {
      failed.push([0, err2.trim()]);
    }
  }
  return failed;
}
var BatchValidationError = class extends Error {
  errors;
  /** (0-based index into the caller's `changes`, reason) for every failure. */
  failed;
  constructor(errors, failed) {
    super("Batch validation failed:\n" + errors.join("\n"));
    this.name = "BatchValidationError";
    this.errors = errors;
    this.failed = failed ?? extract_failed_indices(errors);
  }
};
function sequential_context_hint(applied_so_far) {
  return `
  Note: ${applied_so_far} earlier edit(s) in this batch validated against the intermediate document state; because this batch failed, it was rolled back and nothing was saved. Batches apply sequentially \u2014 each edit must target the document text as it reads AFTER the preceding edits (e.g. target the replacement text an earlier edit introduced, not the original wording).`;
}
var XML_ILLEGAL_CHARS_RE = /[\x00-\x08\x0b\x0c\x0e-\x1f]/g;
var COMMENTED_CHANGE_GRANULARITIES = ["atomic", "word"];
var STRUCTURAL_MARKER_RE = /\[~[^~\]]+~\]\(#[^)]+\)|!\[[^\]]*\]\(docx-image:[^)]*\)|\[(?!~)[^\]]+\]\([^)]+\)/g;
var HEADING_LINE_RE = /^#{1,6} /m;
var TABLE_ROW_RE = /^[ \t]*\|.*\|[ \t]*$/m;
function trimSharedTrailingParagraphMark(target, next) {
  while (target.endsWith("\n\n") && next.endsWith("\n\n")) {
    target = target.slice(0, -2);
    next = next.slice(0, -2);
  }
  return [target, next];
}
var CC_ANCHOR_RE = /\{#\/?cc:\d+[^}]*\}/g;
var CC_EMPTY_PAIR_RE = /^\{#cc:(\d+)[^}]*\}(?:\{>>placeholder:[^<]*<<\})?\{#\/cc:\1\}$/;
var PROPS_REVERT_PRESERVED_CHILDREN = {
  "w:sectPr": /* @__PURE__ */ new Set(["w:headerReference", "w:footerReference"])
};
var REVISION_NODE_TAGS = ["w:ins", "w:del"];
var PPC_TAGS = ["w:pPrChange", "w:rPrChange", "w:sectPrChange"];
var ALL_REVISION_TAGS = [
  ...REVISION_NODE_TAGS,
  ...PPC_TAGS
];
function normalize_part_name(name) {
  return name.startsWith("/") ? name.substring(1) : name;
}
var STORY_PART_CONTENT_TYPES = [
  "application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.endnotes+xml"
];
function describe_illegal_control_chars(text) {
  if (!text) return null;
  const found = text.match(XML_ILLEGAL_CHARS_RE);
  if (!found) return null;
  const codes = Array.from(new Set(found.map((c) => `0x${c.charCodeAt(0).toString(16).padStart(2, "0")}`))).sort();
  return codes.join(", ");
}
function validate_edit_strings(edits, index_offset = 0) {
  const errors = [];
  for (let i2 = 0; i2 < edits.length; i2++) {
    const edit = edits[i2];
    const t_text = edit.target_text || "";
    const n_text = edit.new_text ?? edit.value ?? "";
    const checked_fields = [
      ["target_text", t_text.replaceAll(PAGE_BREAK_TOKEN, "")],
      ["new_text", n_text.replaceAll(PAGE_BREAK_TOKEN, "")]
    ];
    const comment_problem = describe_invalid_comment(edit.comment);
    if (comment_problem) {
      errors.push(`- Edit ${i2 + 1 + index_offset} Failed: ${comment_problem}`);
    } else if (Array.isArray(edit.comment)) {
      edit.comment.forEach((entry, entry_idx) => {
        checked_fields.push([`comment[${entry_idx}].text`, entry.text || ""]);
        if (entry.author) checked_fields.push([`comment[${entry_idx}].author`, entry.author]);
      });
    } else if (edit.comment) {
      checked_fields.push(["comment", edit.comment]);
    }
    (edit.cells || []).forEach((cell, cell_idx) => {
      checked_fields.push([`cells[${cell_idx}]`, cell || ""]);
    });
    for (const [field_name, field_value] of checked_fields) {
      const described = describe_illegal_control_chars(field_value);
      if (described) {
        errors.push(
          `- Edit ${i2 + 1 + index_offset} Failed: \`${field_name}\` contains control character(s) (${described}) that cannot be stored in a DOCX. Remove them and re-submit.`
        );
      }
    }
    if (n_text.includes("{++") || n_text.includes("{--") || n_text.includes("{>>") || n_text.includes("{==")) {
      errors.push(
        `- Edit ${i2 + 1 + index_offset} Failed: Do not manually write CriticMarkup tags ({++, {--, {>>, {==) in \`new_text\`. The engine handles redlining automatically. To add a comment, use the \`comment\` parameter.`
      );
    }
    if (t_text.includes("[^") || n_text.includes("[^")) {
      const t_fns = (t_text.match(/\[\^(?:fn|en)-[^\]]+\]/g) || []).sort();
      const n_fns = (n_text.match(/\[\^(?:fn|en)-[^\]]+\]/g) || []).sort();
      if (JSON.stringify(t_fns) !== JSON.stringify(n_fns)) {
        if (n_fns.length > t_fns.length || n_fns.some(
          (f) => n_fns.filter((x2) => x2 === f).length > t_fns.filter((x2) => x2 === f).length
        )) {
          errors.push(
            `- Edit ${i2 + 1 + index_offset} Failed: Cannot insert footnote/endnote markers via text replace. Markers like \`[^fn-N]\` are read-only projections. Use Word's References menu.`
          );
        } else {
          errors.push(
            `- Edit ${i2 + 1 + index_offset} Failed: Cannot delete footnote/endnote references via text replace. The marker corresponds to a structural XML element.`
          );
        }
      }
    }
    if (t_text.includes("](") || n_text.includes("](")) {
      const t_links = (t_text.match(/\[(?!~)[^\]]+\]\([^)]+\)/g) || []).sort();
      const n_links = (n_text.match(/\[(?!~)[^\]]+\]\([^)]+\)/g) || []).sort();
      if (t_links.length !== n_links.length) {
        if (n_links.length > t_links.length) {
          errors.push(
            `- Edit ${i2 + 1 + index_offset} Failed: Cannot insert hyperlinks via text replace. Inserting new hyperlinks is not supported; insert the display text instead (editing the text or URL of an existing link IS supported).`
          );
        } else {
          errors.push(
            `- Edit ${i2 + 1 + index_offset} Failed: Cannot delete hyperlinks via text replace. The marker corresponds to a structural XML element.`
          );
        }
      } else if (t_links.length > 1 && JSON.stringify(t_links) !== JSON.stringify(n_links)) {
        errors.push(
          `- Edit ${i2 + 1 + index_offset} Failed: Can only edit or retarget one hyperlink per text replacement. Please split into multiple edits.`
        );
      }
    }
    if (t_text.includes("[~") || n_text.includes("[~")) {
      const t_xrefs = t_text.match(/\[~[^~]+~\]\(#[^\)]+\)/g) || [];
      const n_xrefs = n_text.match(/\[~[^~]+~\]\(#[^\)]+\)/g) || [];
      if (t_xrefs.length !== n_xrefs.length) {
        if (n_xrefs.length > t_xrefs.length) {
          errors.push(
            `- Edit ${i2 + 1 + index_offset} Failed: Cannot insert cross-references via text replace. Markers are read-only projections.`
          );
        } else {
          errors.push(
            `- Edit ${i2 + 1 + index_offset} Failed: Cannot delete cross-references via text replace. The marker corresponds to a structural XML element.`
          );
        }
      } else {
        if (JSON.stringify(t_xrefs) !== JSON.stringify(n_xrefs)) {
          errors.push(
            `- Edit ${i2 + 1 + index_offset} Failed: Modifying or retargeting cross-reference markers is disallowed to prevent dependency corruption.`
          );
        }
      }
    }
    if (t_text.includes("docx-image:") || n_text.includes("docx-image:")) {
      const t_imgs = (t_text.match(/!\[[^\]]*\]\(docx-image:[^)]*\)/g) || []).sort();
      const n_imgs = (n_text.match(/!\[[^\]]*\]\(docx-image:[^)]*\)/g) || []).sort();
      if (JSON.stringify(t_imgs) !== JSON.stringify(n_imgs)) {
        errors.push(
          `- Edit ${i2 + 1 + index_offset} Failed: image markers (![alt](docx-image:N)) are read-only projections of embedded images. They cannot be inserted, altered, or removed via text replacement \u2014 edit the text around the image instead.`
        );
      }
    }
    if (t_text.includes("{#") || n_text.includes("{#")) {
      const t_anchors = t_text.match(/\{#[^\}]+\}/g) || [];
      const n_anchors = n_text.match(/\{#[^\}]+\}/g) || [];
      for (const a of n_anchors) {
        if (n_anchors.filter((x2) => x2 === a).length > t_anchors.filter((x2) => x2 === a).length) {
          errors.push(
            `- Edit ${i2 + 1 + index_offset} Failed: Cannot modify or insert internal anchor markers (\`{#...}\`). These represent structural XML bookmarks.`
          );
          break;
        }
      }
    }
    if (t_text.includes("{#") && t_text.includes("cc:") || n_text.includes("cc:")) {
      const t_cc = t_text.match(CC_ANCHOR_RE) || [];
      const n_cc = n_text.match(CC_ANCHOR_RE) || [];
      const fills_empty_pair = CC_EMPTY_PAIR_RE.test(t_text.trim());
      if (!fills_empty_pair && (t_cc.length !== n_cc.length || t_cc.some((v, k) => v !== n_cc[k]))) {
        errors.push(
          `- Edit ${i2 + 1 + index_offset} Failed: Cannot insert, alter, or remove content-control anchor markers (\`{#cc:N}\` / \`{#/cc:N}\`). They are read-only projections of the control's structure, not text. Edit the content BETWEEN the anchors, keeping both tokens in \`new_text\` exactly as they appear.`
        );
      }
    }
    if (edit.type === "modify" && n_text) {
      const lines = n_text.split(/[\r\n]+/);
      for (const line of lines) {
        const stripped = line.trimStart();
        if (stripped.startsWith("#######")) {
          const level = stripped.length - stripped.replace(/^#+/, "").length;
          if (stripped.substring(level).startsWith(" ") || stripped.substring(level) === "") {
            errors.push(
              `- Edit ${i2 + 1 + index_offset} Failed: Heading level ${level} is not supported (maximum is 6).`
            );
            break;
          }
        }
      }
    }
    if (t_text.includes("READONLY_BOUNDARY_START") || n_text.includes("READONLY_BOUNDARY_START") || t_text.includes("# Document Structure (Read-Only)") || n_text.includes("# Document Structure (Read-Only)") || t_text.includes("Document Structure (Read-Only)") || n_text.includes("Document Structure (Read-Only)")) {
      errors.push(
        `- Edit ${i2 + 1 + index_offset} Failed: Modification targets the read-only boundary (Structural Appendix). This section cannot be edited.`
      );
    }
  }
  return errors;
}
var RedlineEngine = class _RedlineEngine {
  doc;
  author;
  timestamp;
  current_id;
  mapper;
  /** Anchor pairs as offsets into mapper.full_text; invalidated with it. */
  _cc_anchor_pairs = null;
  /** (projection text, ledger rows) - see _field_entries. */
  _field_entries_cache = null;
  comments_manager;
  clean_mapper = null;
  original_mapper = null;
  skipped_details = [];
  /** CC-4 per-batch override opt-outs (spec-gates §1); all default false. */
  gate_overrides = NO_OVERRIDES;
  /** Protection state, read once at load (spec-gates §3). */
  protection = UNPROTECTED;
  /** Controls whose locks an override actually bypassed, for the report
   *  disclosure (spec-gates §5). Reset per batch. */
  _overridden_controls = [];
  /** Comment removals accept_all_revisions actually performed, attributed to
   *  their authors ("Com:1 (by Sarah Chen)") — see B2 in
   *  BUG_comment_threading_anchoring_and_typography.md. */
  removed_comment_notes = [];
  /**
   * Whether the LAST batch that was rejected provably left the document as it
   * was (see _verify_rollback). A caller that reuses this engine's DOM after a
   * rejection — the MCP hot-DOM slot pins it back for the retry that usually
   * follows — MUST check this: `false` means the in-memory document no longer
   * matches the file it was loaded from, and reusing it compounds the damage
   * (BUG 2026-08-12: one comment collected three identical replies that way).
   */
  rollback_verified = true;
  id_discovery_hint;
  markup_mode = "track_changes";
  resolve_numbering = true;
  // "atomic": a commented modify is ONE tracked change wrapped by its comment
  // (see _word_diff_sub_edits). "word": it fans out word by word like an
  // uncommented modify, and its comment spans the first fragment to the last.
  // Python twin: RedlineEngine.__init__.
  commented_change_granularity = "atomic";
  _in_process_batch = false;
  /** Revision-element index for the review-action paths; self-invalidating on
   *  the document's mutation counter (see _getRevisionIndex). */
  _revisionIndex = null;
  constructor(doc, author = "Adeu AI (TS)", opts) {
    const granularity = opts?.commented_change_granularity ?? "atomic";
    if (!COMMENTED_CHANGE_GRANULARITIES.includes(granularity)) {
      throw new Error(
        `commented_change_granularity must be one of ${COMMENTED_CHANGE_GRANULARITIES.join(", ")}, got ${JSON.stringify(granularity)}`
      );
    }
    this.commented_change_granularity = granularity;
    this.doc = doc;
    this.author = author;
    this.id_discovery_hint = opts?.id_discovery_hint ?? null;
    this.markup_mode = opts?.markup_mode === "manual" ? "manual" : "track_changes";
    this.resolve_numbering = opts?.resolve_numbering ?? true;
    this.gate_overrides = {
      ignore_control_locks: opts?.ignore_control_locks ?? false,
      ignore_document_protection: opts?.ignore_document_protection ?? false,
      allow_untracked_writes: opts?.allow_untracked_writes ?? false
    };
    this.protection = readDocumentProtection(doc);
    if (opts?.timestamp instanceof Date) {
      this.timestamp = opts.timestamp.toISOString().replace(/\.\d{3}Z$/, "Z");
    } else if (typeof opts?.timestamp === "string") {
      this.timestamp = opts.timestamp;
    } else {
      this.timestamp = (/* @__PURE__ */ new Date()).toISOString().replace(/\.\d{3}Z$/, "Z");
    }
    const w16du_ns = "http://schemas.microsoft.com/office/word/2023/wordml/word16du";
    for (const part of this.doc.pkg.parts) {
      if (part === this.doc.part) {
        if (!part._element.hasAttribute("xmlns:w16du")) {
          const od = part._element.ownerDocument;
          const wasClean = isPartClean(od);
          part._element.setAttribute("xmlns:w16du", w16du_ns);
          if (wasClean) markPartClean(od);
        }
      }
    }
    this.current_id = this._scan_existing_ids();
    this.mapper = new DocumentMapper(this.doc, false, false, this.resolve_numbering);
    this._cc_anchor_pairs = null;
    this._field_entries_cache = null;
    this.comments_manager = new CommentsManager(this.doc);
  }
  /**
   * Return a hint when a short, single-token anchor contains punctuation that
   * can split awkwardly, else null.
   *
   * Surface this ONLY for edits that actually failed to match/apply. On a
   * successful edit the batch report already carries the redline preview, so
   * emitting this would be a false positive: the punctuation (dates,
   * `[_name_]` placeholders, `____` blanks) is frequently the literal target
   * and the edit succeeds despite it. Mirrors the Python engine.
   */
  _check_punctuation_warning(target_text) {
    if (!target_text) return null;
    if (target_text.length > 20 || target_text.includes(" ")) return null;
    if (target_text.includes("_") || target_text.includes("-")) {
      return `Warning: target_text '${target_text}' contains tokenization-splitting punctuation ('_' or '-'). This can trigger mid-word splits in the diff engine. Consider using a longer plain-prose anchor.`;
    }
    return null;
  }
  /**
   * Build a single (unfragmented) sub-edit for a commented change.
   *
   * Shared prefix/suffix are still trimmed (word-boundary aware) so the redline
   * stays minimal at the edges, but the changed middle is emitted as ONE tracked
   * change rather than fanned out per word. The comment then anchors around the
   * whole span. See _word_diff_sub_edits for why a commented change must not be
   * split.
   */
  _single_commented_sub_edit(target_str, new_str, base_offset, comment, is_table, active_mapper) {
    let final_target;
    let final_new;
    let start;
    let op;
    if (target_str === new_str) {
      final_target = target_str;
      final_new = new_str;
      start = base_offset;
      op = "COMMENT_ONLY";
    } else {
      const [prefix_len, suffix_len] = trim_common_context(target_str, new_str);
      final_target = target_str.slice(prefix_len, target_str.length - suffix_len);
      final_new = new_str.slice(prefix_len, new_str.length - suffix_len);
      start = base_offset + prefix_len;
      [final_target, final_new] = trimSharedTrailingParagraphMark(
        final_target,
        final_new
      );
      if (!final_target && final_new) {
        op = "INSERTION";
      } else if (final_target && !final_new) {
        op = "DELETION";
      } else {
        op = "MODIFICATION";
      }
    }
    const sub_edit = {
      type: "modify",
      target_text: final_target,
      new_text: final_new,
      comment
    };
    sub_edit._resolved_start_idx = start;
    sub_edit._match_start_index = start;
    sub_edit._active_mapper_ref = active_mapper;
    sub_edit._internal_op = op;
    if (is_table) {
      sub_edit._is_table_edit = true;
    }
    return [sub_edit];
  }
  /**
   * Refuses an edit that ADDS a heading or a Markdown table to a page header
   * or footer. Agents anchor "add a summary at the top of the document" on the
   * first text they read, which is often the header: final-2's indenture runs
   * wrote a heading and a deviations table into word/header1.xml, so it
   * repeated on every page. Wording changes and plain extra lines in a header
   * stay allowed (letterheads legitimately have several). Python twin.
   */
  _header_block_error(edit_number, mapper, part_index, final_target, final_new) {
    const kind = mapper.part_kind_of(part_index);
    if (kind !== "header" && kind !== "footer") return null;
    const adds = (re) => re.test(final_new) && !re.test(final_target);
    if (!adds(HEADING_LINE_RE) && !adds(TABLE_ROW_RE)) return null;
    const name = mapper.part_names[part_index] || "";
    const where = `page ${kind}` + (name ? ` (${name})` : "");
    const [edge, end_word] = kind === "header" ? ["first", "start"] : ["last", "end"];
    const anchor = mapper.body_edge_line(kind === "footer");
    let hint = anchor ? `: '${anchor}'` : "";
    const count = anchor ? mapper.full_text.split(anchor).length - 1 : 0;
    if (count > 1) {
      hint += kind === "header" ? ` (it appears ${count} times: pass match_mode="first")` : ` (it appears ${count} times: include the paragraph before it so the target is unique)`;
    }
    return `- Edit ${edit_number} Failed: target_text is in the ${where}, which repeats on every page; headings and tables cannot be added there. To add content at the ${end_word} of the document, target the ${edge} body paragraph instead${hint}. Wording changes inside the ${kind} are still allowed.`;
  }
  /**
   * The target a failure message names: the CALLER's edit, never an internal
   * sub-edit. A word-diff fragment such as `**` means nothing to the agent
   * that wrote "in accordance with Section 6(e) …" (Python twin).
   */
  _report_target(edit) {
    const parent = edit._parent_edit_ref;
    let display_text;
    if (parent && (parent.target_text || "").trim()) {
      display_text = parent.target_text;
    } else {
      display_text = edit.target_text || "insertion";
      if (!display_text.trim() && edit._original_target_text) {
        display_text = edit._original_target_text;
      }
    }
    return display_text.trim().substring(0, 40) || "insertion";
  }
  _word_diff_sub_edits(target_str, new_str, base_offset, parent_comment = null, is_table = false, active_mapper = null) {
    const word_mode = parent_comment !== null && parent_comment !== void 0 && this.commented_change_granularity === "word";
    if (parent_comment !== null && parent_comment !== void 0 && !word_mode) {
      return this._single_commented_sub_edit(
        target_str,
        new_str,
        base_offset,
        parent_comment,
        is_table,
        active_mapper
      );
    }
    let raw_sub_edits = [];
    try {
      raw_sub_edits = generate_edits_from_text(target_str, new_str);
    } catch (e) {
      console.error("generate_edits_from_text failed, falling back to wholesale edit", e);
      raw_sub_edits = [];
    }
    const _marker_only = (text) => {
      const stripped = text.trim();
      return stripped.length > 0 && /^[*_]+$/.test(stripped);
    };
    raw_sub_edits = raw_sub_edits.filter(
      (e) => !((!e.target_text || _marker_only(e.target_text)) && (!e.new_text || _marker_only(e.new_text)) && (e.target_text || e.new_text))
    );
    for (const e of raw_sub_edits) {
      if (e.target_text && _marker_only(e.target_text) && e.new_text && !_marker_only(e.new_text)) {
        e.target_text = "";
      }
    }
    if (!raw_sub_edits || raw_sub_edits.length === 0) {
      const joins_group = word_mode && target_str !== new_str;
      const fallback_edit = {
        type: "modify",
        target_text: target_str,
        new_text: new_str,
        comment: joins_group ? null : parent_comment
      };
      if (joins_group) fallback_edit._group_comment = parent_comment;
      fallback_edit._resolved_start_idx = base_offset;
      fallback_edit._match_start_index = base_offset;
      fallback_edit._active_mapper_ref = active_mapper;
      if (is_table) {
        fallback_edit._is_table_edit = true;
      }
      if (target_str === new_str) {
        fallback_edit._internal_op = "COMMENT_ONLY";
      } else if (!target_str && new_str) {
        fallback_edit._internal_op = "INSERTION";
      } else if (target_str && !new_str) {
        fallback_edit._internal_op = "DELETION";
      } else if (target_str && new_str) {
        fallback_edit._internal_op = "MODIFICATION";
      } else {
        fallback_edit._internal_op = "COMMENT_ONLY";
      }
      return [fallback_edit];
    }
    const sub_edits = [];
    let comment_assigned = false;
    for (const raw_edit of raw_sub_edits) {
      const sub_start = base_offset + (raw_edit._match_start_index || 0);
      const should_attach_comment = parent_comment !== null && !comment_assigned && !word_mode;
      if (should_attach_comment) {
        comment_assigned = true;
      }
      const sub_edit = {
        type: "modify",
        target_text: raw_edit.target_text,
        new_text: raw_edit.new_text,
        comment: should_attach_comment ? parent_comment : null
      };
      if (word_mode) {
        sub_edit._group_comment = parent_comment;
      }
      sub_edit._resolved_start_idx = sub_start;
      sub_edit._match_start_index = sub_start;
      sub_edit._active_mapper_ref = active_mapper;
      if (is_table) {
        sub_edit._is_table_edit = true;
      }
      const t_val = raw_edit.target_text;
      const n_val = raw_edit.new_text;
      if (!t_val && n_val) {
        sub_edit._internal_op = "INSERTION";
      } else if (t_val && !n_val) {
        sub_edit._internal_op = "DELETION";
      } else if (t_val && n_val) {
        sub_edit._internal_op = "MODIFICATION";
      } else {
        sub_edit._internal_op = "COMMENT_ONLY";
      }
      sub_edits.push(sub_edit);
    }
    return sub_edits;
  }
  /**
   * Best-effort "did you mean" hint for a failed target. The common loop trap
   * (observed in the field) is an anchored regex like `^\( x \)$` against a
   * mid-document string: ^/$ bind to the whole full_text, so it never matches
   * even though the literal `( x )` is present. We strip regex anchoring/escapes
   * and probe full_text for a literal occurrence; if found, we tell the model
   * the exact literal that WOULD match so it drops the anchors instead of
   * escalating the regex further.
   */
  _nearest_match_hint(target_text, is_regex) {
    if (!target_text) return "";
    let probe = target_text;
    if (is_regex) {
      probe = probe.replace(/^\^/, "").replace(/\$$/, "");
      probe = probe.replace(/^\\s\*/, "").replace(/\\s\*$/, "");
      probe = probe.replace(/\\([.^$*+?()[\]{}|\\/])/g, "$1");
    }
    probe = probe.trim();
    if (!probe || probe === target_text) {
      if (!is_regex) return "";
    }
    const idx = this.mapper.full_text.indexOf(probe);
    if (idx !== -1) {
      const ctx_start = Math.max(0, idx - 15);
      const ctx_end = Math.min(
        this.mapper.full_text.length,
        idx + probe.length + 15
      );
      const ctx = this.mapper.full_text.substring(ctx_start, ctx_end).replace(/\n/g, " ");
      return `
  Did you mean the literal "${probe}"? It appears in the document (\u2026${ctx}\u2026). If you used a regex, drop the ^/$ anchors \u2014 they match the start/end of the entire document, not a line.`;
    }
    return "";
  }
  // CriticMarkup wrapper pairs used when tidying preview context windows.
  static _PREVIEW_WRAPPER_PAIRS = [
    ["{--", "--}"],
    ["{++", "++}"],
    ["{==", "==}"],
    ["{>>", "<<}"]
  ];
  /**
   * Makes a fixed-width slice of the raw-view projection presentable: drops
   * complete {>>...<<} meta blocks (annotations of pre-existing changes, not
   * part of this edit) and any wrapper fragments the window boundary chopped
   * in half. Without this, previews leak internal scaffolding like
   * "[Chg:5 delete]" (QA H1). Mirrors the Python engine.
   */
  static _tidy_preview_context(snippet, side) {
    snippet = snippet.replace(/\{>>[\s\S]*?<<\}/g, "");
    for (const [open_tok, close_tok] of _RedlineEngine._PREVIEW_WRAPPER_PAIRS) {
      if (side === "before") {
        let depth = 0;
        let cut = 0;
        let i2 = 0;
        while (i2 < snippet.length) {
          if (snippet.startsWith(open_tok, i2)) {
            depth += 1;
            i2 += open_tok.length;
          } else if (snippet.startsWith(close_tok, i2)) {
            if (depth === 0) cut = i2 + close_tok.length;
            else depth -= 1;
            i2 += close_tok.length;
          } else {
            i2 += 1;
          }
        }
        snippet = snippet.substring(cut);
      } else {
        const opens = [];
        let i2 = 0;
        while (i2 < snippet.length) {
          if (snippet.startsWith(open_tok, i2)) {
            opens.push(i2);
            i2 += open_tok.length;
          } else if (snippet.startsWith(close_tok, i2)) {
            if (opens.length > 0) opens.pop();
            i2 += close_tok.length;
          } else {
            i2 += 1;
          }
        }
        if (opens.length > 0) snippet = snippet.substring(0, opens[0]);
      }
    }
    if (side === "before") {
      snippet = snippet.replace(/^[-+=<>]{0,2}\}/, "");
    } else {
      snippet = snippet.replace(/\{[-+=<>]{0,2}$/, "");
    }
    return snippet;
  }
  /**
   * Snapshots the document text around a resolved edit BEFORE anything is
   * applied. Previews rendered after the batch mutates the DOM cannot slice
   * full_text at the stored offsets: applied edits shift offsets and inject
   * tracked-change markup, garbling previews with unrelated edits and
   * internal scaffolding (QA H1).
   */
  _capture_preview_context(edit) {
    if (edit.type !== "modify") return;
    const start_idx = edit._resolved_start_idx;
    if (start_idx === void 0 || start_idx === null) return;
    const active_mapper = edit._active_mapper_ref || this.mapper;
    const full_text = active_mapper.full_text;
    if (!full_text) return;
    const length = (edit.target_text || "").length;
    const before = full_text.substring(
      Math.max(0, start_idx - PREVIEW_CONTEXT_CHARS),
      start_idx
    );
    const after = full_text.substring(
      start_idx + length,
      start_idx + length + PREVIEW_CONTEXT_CHARS
    );
    edit._preview_context = [
      _RedlineEngine._tidy_preview_context(before, "before"),
      _RedlineEngine._tidy_preview_context(after, "after")
    ];
  }
  /**
   * Like _capture_preview_context, but snapshots the context around the
   * ORIGINAL edit's full matched span (stashed by _pre_resolve_heuristic_edit),
   * so the report preview can present the complete logical change of a
   * compound modification instead of its first sub-edit.
   */
  _capture_parent_preview_context(parent) {
    if (!parent || parent.type !== "modify") return;
    if (parent._preview_context || !parent._preview_span) return;
    const [start_idx, match_len] = parent._preview_span;
    const active_mapper = parent._preview_mapper_ref || this.mapper;
    const full_text = active_mapper.full_text;
    if (!full_text) return;
    const before = full_text.substring(
      Math.max(0, start_idx - PREVIEW_CONTEXT_CHARS),
      start_idx
    );
    const after = full_text.substring(
      start_idx + match_len,
      start_idx + match_len + PREVIEW_CONTEXT_CHARS
    );
    parent._preview_context = [
      _RedlineEngine._tidy_preview_context(before, "before"),
      _RedlineEngine._tidy_preview_context(after, "after")
    ];
  }
  /**
   * Renders the preview from the edit's full matched span. The common
   * prefix/suffix between matched and replacement text is moved into the
   * surrounding context so the {--...--}{++...++} block shows the minimal
   * complete change.
   */
  _build_full_match_preview(edit) {
    let [context_before, context_after] = edit._preview_context;
    let matched = edit._preview_matched_text || "";
    let new_text = edit._preview_new_text !== void 0 && edit._preview_new_text !== null ? edit._preview_new_text : edit.new_text || "";
    const [matched_clean, matched_style] = this._parse_markdown_style(matched);
    const [new_clean, new_style] = this._parse_markdown_style(new_text);
    if (matched_style && matched_style.startsWith("Heading")) {
      context_before = context_before + matched.substring(0, matched.length - matched_clean.length);
      matched = matched_clean;
    }
    if (new_style && new_style.startsWith("Heading")) {
      new_text = new_clean;
    }
    const [prefix_len, suffix_len] = trim_common_context(matched, new_text);
    let display_target = matched.substring(
      prefix_len,
      matched.length - suffix_len
    );
    let display_new = new_text.substring(
      prefix_len,
      new_text.length - suffix_len
    );
    context_before = context_before + matched.substring(0, prefix_len);
    if (suffix_len) {
      context_after = matched.substring(matched.length - suffix_len) + context_after;
    }
    display_target = truncate_middle(display_target, PREVIEW_TEXT_CAP);
    display_new = truncate_middle(display_new, PREVIEW_TEXT_CAP);
    let critic_markup;
    if (!display_target && !display_new) {
      const anchor = truncate_middle(matched, PREVIEW_TEXT_CAP);
      const body = anchor ? `{==${anchor}==}` : "";
      critic_markup = `${context_before.substring(0, context_before.length - matched.length)}${body}${context_after}`;
    } else {
      const deletion = display_target ? `{--${display_target}--}` : "";
      const insertion = display_new ? `{++${display_new}++}` : "";
      critic_markup = `${context_before}${deletion}${insertion}${context_after}`;
    }
    let clean_text = critic_markup;
    clean_text = clean_text.replace(/\{>>[\s\S]*?<<\}/g, "");
    clean_text = clean_text.replace(/\{--[\s\S]*?--\}/g, "");
    clean_text = clean_text.replace(/\{\+\+([\s\S]*?)\+\+\}/g, "$1");
    return [critic_markup, clean_text];
  }
  /**
   * The "new text" a batch report should show for an edit. InsertTableRow has
   * no new_text field — surface its cell contents rather than a misleading
   * empty string (QA M4).
   */
  static _report_new_text(edit) {
    if (edit && edit.type === "insert_row" && Array.isArray(edit.cells)) {
      return edit.cells.join(" | ");
    }
    return edit && edit.new_text || "";
  }
  /**
   * Primary preview path (QA 2026-07-23 F6/F21b): slices the document's
   * ACTUAL post-apply projection instead of synthesizing
   * {--target--}{++new++} from the edit's inputs. The edit's revisions are
   * located through the ids it minted (all occurrences of a match_mode="all"
   * fan-out), the covering windows (±PREVIEW_CONTEXT_CHARS, merged when they
   * touch) are cut from the RAW projection, and the clean preview is the
   * accepted-state rendering of those same windows. This is what makes
   * previews faithful: every occurrence is visible, OTHER pending changes
   * keep their CriticMarkup instead of reading as silently accepted, markup
   * never nests, and an empty resolved target can no longer fabricate a
   * "{----}" token. {>>…<<} meta bubbles are stripped to keep previews
   * compact. Returns null when the edit's spans cannot be located (e.g. a
   * pure restyle with no run-level revision) — callers fall back to the
   * synthetic preview.
   */
  _build_postapply_previews(edit) {
    const ids = new Set(
      (edit._minted_change_ids || []).map((x2) => String(x2))
    );
    const cids = new Set(
      (edit._minted_comment_ids || []).map((x2) => String(x2))
    );
    if (ids.size === 0 && cids.size === 0) return null;
    const mapper = this.mapper;
    if (!mapper.full_text) mapper["_build_map"]();
    const full_text = mapper.full_text;
    if (!full_text) return null;
    const hit_ranges = [];
    for (const s of mapper.spans) {
      const hit = s.ins_id && ids.has(String(s.ins_id)) || s.del_id && ids.has(String(s.del_id)) || cids.size > 0 && s.comment_ids && s.comment_ids.some((c) => cids.has(String(c)));
      if (hit) hit_ranges.push([s.start, s.end]);
    }
    if (hit_ranges.length === 0) return null;
    const bubble_re = /\{>>[\s\S]*?<<\}/g;
    const cuts = [];
    let bubble_match;
    while ((bubble_match = bubble_re.exec(full_text)) !== null) {
      cuts.push([
        bubble_match.index,
        bubble_match.index + bubble_match[0].length
      ]);
    }
    let visible_text = full_text;
    let to_visible = (pos) => pos;
    if (cuts.length > 0) {
      const pieces = [];
      let prev = 0;
      for (const [c_start, c_end] of cuts) {
        pieces.push(full_text.substring(prev, c_start));
        prev = c_end;
      }
      pieces.push(full_text.substring(prev));
      visible_text = pieces.join("");
      to_visible = (pos) => {
        let removed = 0;
        for (const [c_start, c_end] of cuts) {
          if (pos >= c_end) removed += c_end - c_start;
          else if (pos > c_start) {
            removed += pos - c_start;
            break;
          } else break;
        }
        return pos - removed;
      };
    }
    hit_ranges.sort((a, b) => a[0] - b[0]);
    const windows = [];
    for (const [r_start, r_end] of hit_ranges) {
      const v_start = to_visible(r_start);
      const v_end = to_visible(r_end);
      const w_start = Math.max(0, v_start - PREVIEW_CONTEXT_CHARS);
      const w_end = Math.min(
        visible_text.length,
        v_end + PREVIEW_CONTEXT_CHARS
      );
      const last = windows.length > 0 ? windows[windows.length - 1] : null;
      if (last && w_start <= last[1]) {
        last[1] = Math.max(last[1], w_end);
      } else {
        windows.push([w_start, w_end]);
      }
    }
    const parts = [];
    for (const [w_start, w_end] of windows) {
      let w = visible_text.substring(w_start, w_end);
      w = _RedlineEngine._tidy_preview_context(w, "before");
      w = _RedlineEngine._tidy_preview_context(w, "after");
      parts.push(w);
    }
    const critic_raw = parts.join("\n\u2026\n");
    let clean = critic_raw;
    clean = clean.replace(/\{>>[\s\S]*?<<\}/g, "");
    clean = clean.replace(/\{--[\s\S]*?--\}/g, "");
    clean = clean.replace(/\{\+\+([\s\S]*?)\+\+\}/g, "$1");
    clean = clean.replace(/\{==([\s\S]*?)==\}/g, "$1");
    const cap = PREVIEW_TEXT_CAP * 2 + 4 * PREVIEW_CONTEXT_CHARS;
    return [
      truncate_middle(critic_raw, cap),
      truncate_middle(clean, cap)
    ];
  }
  _build_edit_context_previews(edit) {
    if (edit.type !== "modify") return [null, null];
    const sliced = this._build_postapply_previews(edit);
    if (sliced) return sliced;
    if (edit._preview_span && edit._preview_context) {
      return this._build_full_match_preview(edit);
    }
    if (edit._resolved_proxy_edit) {
      edit = edit._resolved_proxy_edit;
    }
    let start_idx = edit._resolved_start_idx;
    if (start_idx === void 0 || start_idx === null) return [null, null];
    let target_text = edit.target_text || "";
    let new_text = edit.new_text || "";
    const [clean_target, target_style] = this._parse_markdown_style(target_text);
    if (target_style && target_style.startsWith("Heading")) {
      const prefix_len = target_text.length - clean_target.length;
      start_idx += prefix_len;
      target_text = clean_target;
    }
    const [clean_new, new_style] = this._parse_markdown_style(new_text);
    if (new_style && new_style.startsWith("Heading")) {
      new_text = clean_new;
    }
    const length = target_text.length;
    let context_before;
    let context_after;
    if (edit._preview_context) {
      [context_before, context_after] = edit._preview_context;
    } else {
      const active_mapper = edit._active_mapper_ref || this.mapper;
      const full_text = active_mapper.full_text;
      if (!full_text) return [null, null];
      context_before = _RedlineEngine._tidy_preview_context(
        full_text.substring(
          Math.max(0, start_idx - PREVIEW_CONTEXT_CHARS),
          start_idx
        ),
        "before"
      );
      context_after = _RedlineEngine._tidy_preview_context(
        full_text.substring(
          start_idx + length,
          start_idx + length + PREVIEW_CONTEXT_CHARS
        ),
        "after"
      );
    }
    const display_target = truncate_middle(target_text, PREVIEW_TEXT_CAP);
    const display_new = truncate_middle(new_text, PREVIEW_TEXT_CAP);
    const deletion = display_target ? `{--${display_target}--}` : "";
    const insertion = display_new ? `{++${display_new}++}` : "";
    const critic_markup = `${context_before}${deletion}${insertion}${context_after}`;
    let clean_text = critic_markup;
    clean_text = clean_text.replace(/\{>>.*?<<\}/gs, "");
    clean_text = clean_text.replace(/\{--.*?--\}/gs, "");
    clean_text = clean_text.replace(/\{\+\+(.*?)\+\+\}/gs, "$1");
    return [critic_markup, clean_text];
  }
  /**
   * Every root a bulk revision pass must traverse: the main body plus every
   * other wordprocessingml XML part (headers, footers, notes, comments, ...).
   * Shared by accept_all_revisions / reject_all_revisions / _scan_existing_ids
   * (issue #114 — the id scan used to read the body only, so a fresh engine
   * minted duplicates of ids already present in a header).
   */
  _revision_roots() {
    const roots = [this.doc.element];
    for (const part of this.doc.pkg.parts) {
      if (part === this.doc.part) continue;
      if (part.contentType.includes("wordprocessingml") && part.contentType.endsWith("+xml")) {
        roots.push(part._element);
      }
    }
    return roots;
  }
  /**
   * [element, part path] for every part a targeted accept/reject can address:
   * the main body plus the story parts the mapper projects. This is where
   * revision ids live per part (issue #114) — the resolution index walks
   * exactly these roots.
   */
  _story_roots() {
    const roots = [
      [this.doc.element, normalize_part_name(this.doc.part.partname)]
    ];
    for (const part of this.doc.pkg.parts) {
      if (part === this.doc.part) continue;
      if (STORY_PART_CONTENT_TYPES.includes(part.contentType)) {
        roots.push([part._element, normalize_part_name(part.partname)]);
      }
    }
    return roots;
  }
  _sync_fallbacks() {
    sync_alternate_content_fallbacks(
      this._revision_roots(),
      () => this._getNextId()
    );
  }
  _scan_existing_ids() {
    let maxId = 0;
    for (const root of this._revision_roots()) {
      for (const tag of ["w:ins", "w:del", "w:pPrChange"]) {
        const elements = findAllDescendants(root, tag);
        for (const el of elements) {
          const val2 = parseInt(el.getAttribute("w:id") || "0", 10);
          if (!isNaN(val2) && val2 > maxId) maxId = val2;
        }
      }
    }
    return maxId;
  }
  // ------------------------------------------------------------------
  // set_field (CC-5, spec-set-field.md) - twin of the Python engine's block
  // ------------------------------------------------------------------
  /**
   * The ledger rows for the CURRENT document state.
   *
   * Deliberately re-collected whenever the projection has been rebuilt: a
   * `set_field` earlier in the batch may have filled, cleared or unwrapped a
   * control, and resolving a later one against a stale ledger would target an
   * offset that no longer means what it did.
   */
  _field_entries() {
    const text = this.mapper.full_text;
    if (this._field_entries_cache && this._field_entries_cache[0] === text) {
      return this._field_entries_cache[1];
    }
    const entries = collectFields(this.doc, text);
    this._field_entries_cache = [text, entries];
    return entries;
  }
  /** The controls this `set_field` names, or a FieldResolutionError. */
  _resolve_set_field_targets(edit) {
    return resolveField(this._field_entries(), edit.field, edit.match_mode || "strict");
  }
  _sdt_info_for_ordinal(ordinal) {
    const infos = this.mapper._sdt_infos;
    if (!infos) return null;
    for (const info of infos.values()) {
      if (info.ordinal === ordinal) return info;
    }
    return null;
  }
  /**
   * The projection offsets BETWEEN this control's anchor pair, or null when
   * the control does not anchor (spec §1 leaves groups, repeating sections
   * and nested rich-text ledger-only).
   */
  _cc_content_range(ordinal) {
    this._field_label_at(0);
    for (const [start, end, ord] of this._cc_anchor_pairs ?? []) {
      if (ord === ordinal) return [start, end];
    }
    return null;
  }
  /** Drop everything keyed on the projection after an untracked write. */
  _invalidate_projection_caches() {
    this.mapper["_build_map"]();
    this._cc_anchor_pairs = null;
    this._field_entries_cache = null;
    this._field_entries_cache = null;
  }
  /**
   * `w:sdtContent` when `offset` is the content position of an EMPTY control.
   *
   * This is the "empty-pair insertion" surface (A4.10): the sanctioned way to
   * fill a field with a text-first edit is to type between its anchors, which
   * produces an insertion at the exact offset where the pair's open and close
   * tokens meet. Offsets alone cannot express "inside" there - the control
   * contains no run to anchor to - so without this the value lands NEXT TO
   * the field and the control stays empty.
   *
   * Shared with `set_field` deliberately: A4.10 requires the two routes to
   * produce identical XML, and the only way to guarantee that is for them to
   * run the same code rather than to agree by inspection.
   */
  _empty_control_fill_host(mapper, offset) {
    const text = mapper?.full_text ?? "";
    if (!text) return null;
    const opens = /* @__PURE__ */ new Map();
    const re = /\{#(\/?)cc:(\d+)(?: [^}]*)?\}/g;
    let m;
    while ((m = re.exec(text)) !== null) {
      const ordinal = Number(m[2]);
      if (m[1]) {
        const openEnd = opens.get(ordinal);
        opens.delete(ordinal);
        if (openEnd !== void 0 && openEnd === m.index && m.index === offset) {
          const info = this._sdt_info_for_ordinal(ordinal);
          if (!info) return null;
          if (info.showingPlaceholder && clearPlaceholder(info)) {
            this._cc_anchor_pairs = null;
            this._field_entries_cache = null;
            this._field_entries_cache = null;
          }
          return sdtContent(info.element);
        }
      } else {
        opens.set(ordinal, m.index + m[0].length);
      }
    }
    return null;
  }
  /**
   * The checkbox fill (A4.6), which cannot desugar into a ModifyText.
   *
   * A checkbox has no anchor pair and no editable span - it projects as a
   * virtual bracket token - so there is no offset for a pinned edit to
   * target. It is written directly instead: the state attribute flips
   * silently, and the glyph swap carries the redline.
   *
   * `w:ins` goes BEFORE `w:del`, which is Word's own order (CC-6(b)) and is
   * visible rather than cosmetic: the projection reads document order, so the
   * reverse would render the toggle backwards.
   */
  _apply_checkbox_set_field(edit, entry, info) {
    const checked = parseCheckboxValue(edit.value);
    if (checked === null) {
      const msg = `CC:${entry.ordinal} is a checkbox; '${edit.value}' is neither checked nor unchecked. Use true/false (also accepted: x, [x], 1, 0, yes, no).`;
      edit._applied_status = false;
      edit._error_msg = msg;
      this.skipped_details.push(`- ${msg}`);
      return false;
    }
    const oldRun = glyphRun(info);
    const [char, font] = checkboxGlyph(info, checked);
    const xmlDoc = this.doc.part._element.ownerDocument;
    const newRun = oldRun ? oldRun.cloneNode(true) : xmlDoc.createElement("w:r");
    for (const t of Array.from(newRun.getElementsByTagName("w:t"))) {
      t.parentNode?.removeChild(t);
    }
    const tEl = xmlDoc.createElement("w:t");
    tEl.appendChild(xmlDoc.createTextNode(char));
    newRun.appendChild(tEl);
    if (font) {
      let rpr = findChild(newRun, "w:rPr");
      if (!rpr) {
        rpr = xmlDoc.createElement("w:rPr");
        newRun.insertBefore(rpr, newRun.firstChild);
      }
      for (const existing of Array.from(rpr.getElementsByTagName("w:rFonts"))) {
        existing.parentNode?.removeChild(existing);
      }
      const fonts = xmlDoc.createElement("w:rFonts");
      for (const attr of ["w:ascii", "w:hAnsi", "w:eastAsia", "w:cs"]) {
        fonts.setAttribute(attr, font);
      }
      rpr.insertBefore(fonts, rpr.firstChild);
    }
    const ins = this._create_track_change_tag("w:ins", "", this._getNextId());
    ins.appendChild(newRun);
    const parent = oldRun ? oldRun.parentNode : null;
    if (!parent) {
      const content = sdtContent(info.element);
      if (!content) return false;
      content.appendChild(ins);
    } else {
      parent.insertBefore(ins, oldRun);
      const delTag = this._create_track_change_tag("w:del", "", this._getNextId());
      const delRun = oldRun.cloneNode(true);
      for (const t of Array.from(delRun.getElementsByTagName("w:t"))) {
        const dt = xmlDoc.createElement("w:delText");
        while (t.firstChild) dt.appendChild(t.firstChild);
        for (let i2 = 0; i2 < t.attributes.length; i2++) {
          dt.setAttribute(t.attributes[i2].name, t.attributes[i2].value);
        }
        t.parentNode?.replaceChild(dt, t);
      }
      delTag.appendChild(delRun);
      parent.replaceChild(delTag, oldRun);
    }
    setCheckboxChecked(info, checked);
    edit._applied_status = true;
    edit._occurrences_modified = (edit._occurrences_modified || 0) + 1;
    return true;
  }
  /**
   * Desugar one `set_field` into pinned `ModifyText` sub-edits.
   *
   * This is the whole design of CC-5 in one method. `set_field` writes
   * nothing itself: it performs the untracked teardown Word performs
   * (placeholder state, §4.1-4.2), then hands the actual content change to
   * the ordinary edit pipeline as a position-pinned `ModifyText`. That is
   * what makes A4.12 true by construction - the gates, atomicity, author
   * resolution and reporting all see a normal edit, so `set_field` cannot
   * acquire a special pass through any of them by accident.
   */
  _resolve_set_field(edit, resolved_edits) {
    let hits;
    try {
      hits = this._resolve_set_field_targets(edit);
    } catch (e) {
      edit._applied_status = false;
      edit._error_msg = e?.message ?? String(e);
      this.skipped_details.push(`- ${edit._error_msg}`);
      return;
    }
    const clsOf = (e) => {
      const info = this._sdt_info_for_ordinal(e.ordinal);
      return info ? info.cls : e.cls_word;
    };
    for (const entry of hits) {
      const info = this._sdt_info_for_ordinal(entry.ordinal);
      let msg = refuseClass(clsOf(entry), entry.ordinal);
      if (!msg && info) msg = refuseValue(info, entry.ordinal, edit.value);
      if (msg) {
        edit._applied_status = false;
        edit._error_msg = msg;
        this.skipped_details.push(`- ${msg}`);
        return;
      }
    }
    let touched = false;
    for (const entry of hits) {
      const info = this._sdt_info_for_ordinal(entry.ordinal);
      if (info?.showingPlaceholder && clearPlaceholder(info)) touched = true;
    }
    if (touched) this._invalidate_projection_caches();
    const effective = /* @__PURE__ */ new Map();
    const notes = /* @__PURE__ */ new Map();
    for (const entry of hits) {
      const info = this._sdt_info_for_ordinal(entry.ordinal);
      if (!info) continue;
      if (info.cls === "dropdown" || info.cls === "combobox") {
        const [display, err2] = resolveOption(info, edit.value);
        if (err2) {
          const msg = `CC:${entry.ordinal}: ${err2}`;
          edit._applied_status = false;
          edit._error_msg = msg;
          this.skipped_details.push(`- ${msg}`);
          return;
        }
        effective.set(entry.ordinal, display);
        if (info.cls === "combobox" && !optionIsListed(info, display)) {
          notes.set(entry.ordinal, `'${display}' is not in the option list`);
        }
      } else if (info.cls === "date") {
        const parts = parseIsoDate(edit.value);
        if (!parts) {
          const msg = `CC:${entry.ordinal} is a date control; '${edit.value}' is not a date. Use the canonical YYYY-MM-DD form (e.g. 2026-03-01).`;
          edit._applied_status = false;
          edit._error_msg = msg;
          this.skipped_details.push(`- ${msg}`);
          return;
        }
        const [text, unsupported] = renderDate(parts, info.dateFormat);
        effective.set(entry.ordinal, text);
        if (unsupported) {
          notes.set(
            entry.ordinal,
            `the control's date format '${info.dateFormat}' is not supported in v1; wrote the canonical ${text}`
          );
        }
      }
    }
    const direct = hits.filter((e) => clsOf(e) === "checkbox");
    if (direct.length) {
      let ok = true;
      for (const entry of direct) {
        const info = this._sdt_info_for_ordinal(entry.ordinal);
        if (!info || !this._apply_checkbox_set_field(edit, entry, info)) ok = false;
      }
      if (ok) this._invalidate_projection_caches();
      return;
    }
    for (const entry of hits) {
      const span = this._cc_content_range(entry.ordinal);
      if (!span) {
        const msg = `CC:${entry.ordinal} has no editable content span, so set_field cannot write to it. Run read_docx with mode='fields' to see what this control is.`;
        edit._applied_status = false;
        edit._error_msg = msg;
        this.skipped_details.push(`- ${msg}`);
        return;
      }
      const [start, end] = span;
      const current = this.mapper.full_text.slice(start, end);
      const value = effective.get(entry.ordinal) ?? edit.value;
      const info = this._sdt_info_for_ordinal(entry.ordinal);
      const sub = {
        type: "modify",
        target_text: current,
        new_text: value,
        comment: edit.comment ?? null
      };
      sub._internal_op = !current ? "INSERTION" : !value ? "DELETION" : "MODIFICATION";
      sub._resolved_start_idx = start;
      sub._active_mapper_ref = this.mapper;
      sub._parent_edit_ref = edit;
      if (!current && info) {
        sub._insert_host_el = sdtContent(info.element);
      }
      if (info) {
        if (info.cls === "dropdown" || info.cls === "combobox") {
          setDropdownLastValue(info, value);
        } else if (info.cls === "date") {
          const parts = parseIsoDate(edit.value);
          if (parts) setFullDate(info, parts);
        }
        if (info.bound) {
          const store = findBoundStore(this.doc, info.storeItemId);
          const wrote = !!store && writeBoundValue(store, info.bindingXpath, value, info.prefixMappings);
          const prior = notes.get(entry.ordinal);
          const suffix = prior ? `; ${prior}` : "";
          notes.set(
            entry.ordinal,
            wrote ? `bound store ${info.bindingXpath} updated to match${suffix}` : `WARNING: this field is bound to ${info.bindingXpath} but the data store could not be resolved, so only the visible text was updated. If the store is restored later, Word will overwrite this edit from it.${suffix}`
          );
        }
        if (info.temporary) {
          sub._unwrap_sdt_after = info.element;
          const prior = notes.get(entry.ordinal);
          const unwrapNote = "this control was temporary and has been unwrapped, as Word does on any edit";
          notes.set(entry.ordinal, prior ? `${prior}; ${unwrapNote}` : unwrapNote);
        }
      }
      const note = notes.get(entry.ordinal);
      if (note) {
        edit._warning = edit._warning ? `${edit._warning}; ${note}` : note;
      }
      if (edit._resolved_start_idx === void 0 || edit._resolved_start_idx === null) {
        edit._resolved_start_idx = start;
        edit._resolved_proxy_edit = sub;
      }
      resolved_edits.push([sub, value]);
    }
  }
  /**
   * `CC:<N> "<alias>" (tag: <tag>)` for the control containing `offset`.
   *
   * Audit-trail symmetry with `heading_path` (spec-fields-ledger §6): a
   * reviewer reading the report needs to know an edit landed inside a content
   * control, because that is what decides whether Word will let a human keep
   * it.
   *
   * Resolves the INNERMOST containing control — an edit inside CC:9 reports
   * CC:9, not the group CC:8 that wraps it, which is the more specific and
   * more actionable answer.
   */
  _field_label_at(offset) {
    if (this._cc_anchor_pairs === null) {
      const pairs = [];
      const text = this.mapper.full_text;
      const opens = /* @__PURE__ */ new Map();
      const re = /\{#(\/?)cc:(\d+)(?: [^}]*)?\}/g;
      let m;
      while ((m = re.exec(text)) !== null) {
        const ordinal2 = Number(m[2]);
        if (m[1]) {
          const openEnd = opens.get(ordinal2);
          if (openEnd !== void 0) {
            opens.delete(ordinal2);
            pairs.push([openEnd, m.index, ordinal2]);
          }
        } else {
          opens.set(ordinal2, m.index + m[0].length);
        }
      }
      this._cc_anchor_pairs = pairs;
    }
    let best = null;
    for (const [start, end, ordinal2] of this._cc_anchor_pairs) {
      if (start <= offset && offset <= end) {
        if (best === null || end - start < best[1] - best[0])
          best = [start, end, ordinal2];
      }
    }
    if (best === null) return "";
    const ordinal = best[2];
    let info = null;
    const infos = this.mapper._sdt_infos;
    if (infos) {
      for (const candidate of infos.values()) {
        if (candidate.ordinal === ordinal) {
          info = candidate;
          break;
        }
      }
    }
    let label = `CC:${ordinal}`;
    if (info?.alias) label += ` "${info.alias}"`;
    if (info?.tag) label += ` (tag: ${info.tag})`;
    return label;
  }
  _get_heading_path_and_page(start_idx, text, page_offsets) {
    let page = 1;
    for (let i2 = 0; i2 < page_offsets.length; i2++) {
      if (start_idx >= page_offsets[i2]) {
        page = i2 + 1;
      } else {
        break;
      }
    }
    const textBefore = text.substring(0, start_idx);
    const lines = textBefore.split("\n");
    const path = [];
    let current_level = 999;
    for (let i2 = lines.length - 1; i2 >= 0; i2--) {
      const line = lines[i2];
      const m = line.match(/^(#{1,6})\s+(.*)/);
      if (m) {
        const level = m[1].length;
        if (level < current_level) {
          let cleanHeading = m[2].replace(/\*\*|__|[*_]/g, "").replace(/\{#[^}]+\}/g, "").trim();
          if (cleanHeading.length > 80) {
            cleanHeading = cleanHeading.substring(0, 80) + "...";
          }
          path.unshift(cleanHeading);
          current_level = level;
          if (level === 1) break;
        }
      }
    }
    return [path.join(" > "), page];
  }
  /**
   * Accepts every tracked change.
   *
   * `remove_comments` defaults to FALSE, matching the Python engine's signature:
   * comments are annotations, not revisions, and this call used to eject every
   * one of them unconditionally with no way to opt out. A caller asking to
   * "accept all changes" then also got "delete the reviewer's comments"
   * (BUG_comment_threading_anchoring_and_typography.md B2). Comments whose
   * anchored text an accepted DELETION consumes are still removed either way —
   * Word does the same — and `removed_comments` counts exactly the bodies this
   * call deleted, with `removed_comment_notes` naming each one and its author.
   */
  accept_all_revisions(remove_comments = false) {
    const parts_to_process = this._revision_roots();
    let accepted_insertions = 0;
    let accepted_deletions = 0;
    let accepted_formatting = 0;
    for (const root_element of parts_to_process) {
      accepted_insertions += findAllDescendants(root_element, "w:ins").filter(
        (el) => !is_in_inactive_mc_fallback(el)
      ).length;
      accepted_deletions += findAllDescendants(root_element, "w:del").filter(
        (el) => !is_in_inactive_mc_fallback(el)
      ).length;
      for (const tag of ["w:rPrChange", "w:pPrChange", "w:sectPrChange"]) {
        accepted_formatting += findAllDescendants(root_element, tag).filter(
          (el) => !is_in_inactive_mc_fallback(el)
        ).length;
      }
    }
    const comment_authors_before = this._comment_authors();
    const comments_before = new Set(Object.keys(comment_authors_before));
    this.removed_comment_notes = [];
    for (const root_element of parts_to_process) {
      for (const tag of ["w:rPrChange", "w:sectPrChange"]) {
        for (const el of findAllDescendants(root_element, tag)) {
          if (is_in_inactive_mc_fallback(el)) continue;
          el.parentNode?.removeChild(el);
        }
      }
      const insNodes = findAllDescendants(root_element, "w:ins");
      for (const ins of insNodes) {
        if (is_in_inactive_mc_fallback(ins)) continue;
        this._clean_wrapping_comments(ins);
        const parent = ins.parentNode;
        if (!parent) continue;
        if (parent.tagName === "w:trPr") {
          parent.removeChild(ins);
          continue;
        }
        while (ins.firstChild) {
          parent.insertBefore(ins.firstChild, ins);
        }
        parent.removeChild(ins);
      }
      const pNodes = findAllDescendants(root_element, "w:p");
      for (const p of pNodes) {
        if (is_in_inactive_mc_fallback(p)) continue;
        const pPr = findChild(p, "w:pPr");
        if (pPr) {
          const rPr = findChild(pPr, "w:rPr");
          const delMark = rPr ? findChild(rPr, "w:del") : null;
          if (rPr && delMark) {
            let has_content = false;
            for (const tag of ["w:t", "w:tab", "w:br"]) {
              for (const child of findAllDescendants(p, tag)) {
                if (tag === "w:t" && !child.textContent) continue;
                let is_deleted = false;
                let curr = child.parentNode;
                while (curr && curr !== p) {
                  if (curr.tagName === "w:del") {
                    is_deleted = true;
                    break;
                  }
                  curr = curr.parentNode;
                }
                if (!is_deleted) {
                  has_content = true;
                  break;
                }
              }
              if (has_content) {
                break;
              }
            }
            if (has_content || this._is_last_paragraph_in_cell(p)) {
              rPr.removeChild(delMark);
            } else {
              this._clean_wrapping_comments(p);
              this._delete_comments_in_element(p);
              if (p.parentNode) {
                p.parentNode.removeChild(p);
              }
            }
          }
        }
      }
      const delNodes = findAllDescendants(root_element, "w:del");
      for (const d of delNodes) {
        if (is_in_inactive_mc_fallback(d)) continue;
        this._clean_wrapping_comments(d);
        this._delete_comments_in_element(d);
        const parent = d.parentNode;
        if (parent) {
          if (parent.tagName === "w:trPr") {
            const row = parent.parentNode;
            if (row && row.parentNode) {
              row.parentNode.removeChild(row);
            }
          } else {
            parent.removeChild(d);
          }
        }
      }
      for (const ppc of findAllDescendants(root_element, "w:pPrChange")) {
        if (is_in_inactive_mc_fallback(ppc)) continue;
        ppc.parentNode?.removeChild(ppc);
      }
    }
    if (remove_comments) {
      for (const root_element of parts_to_process) {
        for (const tag of ["w:commentRangeStart", "w:commentRangeEnd"]) {
          for (const el of findAllDescendants(root_element, tag)) {
            el.parentNode?.removeChild(el);
          }
        }
        const refs = findAllDescendants(root_element, "w:commentReference");
        for (const ref of refs) {
          const parent = ref.parentNode;
          if (parent) {
            if (parent.tagName === "w:r" || parent.tagName.endsWith(":r")) {
              const nonRprChildren = Array.from(parent.childNodes).filter(
                (c) => c.nodeType === 1 && c.tagName !== "w:rPr" && c.tagName !== "rPr"
              );
              if (nonRprChildren.length <= 1) {
                parent.parentNode?.removeChild(parent);
              } else {
                parent.removeChild(ref);
              }
            } else {
              parent.removeChild(ref);
            }
          }
        }
      }
    }
    const pkg = this.doc.pkg;
    const comment_partnames = /* @__PURE__ */ new Set();
    for (const part of pkg.parts) {
      if (remove_comments && part.partname.toLowerCase().includes("comments")) {
        comment_partnames.add(part.partname);
        const withSlash = part.partname.startsWith("/") ? part.partname : "/" + part.partname;
        const withoutSlash = part.partname.startsWith("/") ? part.partname.substring(1) : part.partname;
        comment_partnames.add(withSlash);
        comment_partnames.add(withoutSlash);
      }
    }
    if (comment_partnames.size > 0) {
      for (const part of pkg.parts) {
        if (part.partname.endsWith(".rels")) {
          const rels = findAllDescendants(part._element, "Relationship");
          const toRemove = [];
          for (const rel of rels) {
            const target = rel.getAttribute("Target") || "";
            if (target.toLowerCase().includes("comments")) {
              toRemove.push(rel);
              const sourcePath = part.partname.replace("/_rels/", "/").replace(".rels", "");
              const sourcePart = pkg.getPartByPath(sourcePath);
              if (sourcePart) {
                const relId = rel.getAttribute("Id");
                if (relId) sourcePart.rels.delete(relId);
              }
            }
          }
          for (const relEl of toRemove) {
            relEl.parentNode?.removeChild(relEl);
          }
        }
      }
      const ctPart = pkg.getPartByPath("[Content_Types].xml");
      if (ctPart) {
        const overrides = findAllDescendants(ctPart._element, "Override");
        const toRemove = [];
        for (const override of overrides) {
          const partName = override.getAttribute("PartName") || "";
          if (comment_partnames.has(partName) || partName.toLowerCase().includes("comments")) {
            toRemove.push(override);
          }
        }
        for (const overrideEl of toRemove) {
          overrideEl.parentNode?.removeChild(overrideEl);
        }
      }
      pkg.parts = pkg.parts.filter(
        (p) => !p.partname.toLowerCase().includes("comments")
      );
      for (const key of Object.keys(pkg.unzipped)) {
        if (key.toLowerCase().includes("comments")) {
          delete pkg.unzipped[key];
        }
      }
    }
    const after = new Set(this._existing_comment_ids());
    const removed_ids = Array.from(comments_before).filter((cid) => !after.has(cid)).sort((a, b) => {
      const na = /^\d+$/.test(a) ? parseInt(a, 10) : 0;
      const nb = /^\d+$/.test(b) ? parseInt(b, 10) : 0;
      return na - nb || a.localeCompare(b);
    });
    this.removed_comment_notes = removed_ids.map(
      (cid) => `Com:${cid} (by ${comment_authors_before[cid] ?? "Unknown"})`
    );
    this._prune_empty_paragraph_properties();
    this._sync_fallbacks();
    return {
      accepted_insertions,
      accepted_deletions,
      accepted_formatting,
      removed_comments: removed_ids.length
    };
  }
  /**
   * Revert every tracked change, returning the document to the state it had
   * before any revision was proposed. The exact inverse of
   * accept_all_revisions:
   *
   *   - <w:ins>  -> removed together with all of its content (the proposed
   *                 insertion never existed); an inserted row (<w:ins> in
   *                 <w:trPr>) drops the whole row.
   *   - <w:del>  -> unwrapped, restoring the original text (<w:delText> becomes
   *                 <w:t> again); a row-deletion mark in <w:trPr> is removed so
   *                 the row survives.
   *   - paragraph-mark <w:del> in pPr/rPr -> removed, undoing a proposed merge.
   *
   * Comments are annotations, not revisions, so standalone comments are left in
   * place; only anchors stranded inside a rejected insertion are cleaned up.
   *
   * Insertions are reverted before deletions are restored so a deletion nested
   * inside a foreign author's insertion is removed wholesale with the insertion
   * — the contingent text disappears rather than being promoted to committed
   * body text.
   *
   * Known limitation: tracked paragraph STRUCTURE changes (a split recorded as a
   * pilcrow <w:ins>, or a merge recorded as a pilcrow <w:del>) are reverted only
   * to the extent of dropping/keeping the mark; the original paragraph boundary
   * is not reconstructed, because the merge protocol coalesces paragraphs
   * destructively at edit time. Reverting run-level insertions/deletions (the
   * common case) is exact. This limitation is shared with the Python engine.
   */
  reject_all_revisions() {
    const parts_to_process = this._revision_roots();
    for (const root_element of parts_to_process) {
      for (const ppc of findAllDescendants(root_element, "w:pPrChange")) {
        if (is_in_inactive_mc_fallback(ppc)) continue;
        this._revert_ppr_change(ppc);
      }
      const insNodes = findAllDescendants(root_element, "w:ins");
      const rejected_mark_hosts = [];
      for (const ins of insNodes) {
        if (is_in_inactive_mc_fallback(ins)) continue;
        const parent = ins.parentNode;
        if (!parent) continue;
        this._clean_wrapping_comments(ins);
        this._delete_comments_in_element(ins);
        if (parent.tagName === "w:trPr") {
          const row = parent.parentNode;
          if (row && row.parentNode) {
            row.parentNode.removeChild(row);
          }
          continue;
        }
        const grandparent = parent.parentNode;
        if (parent.tagName === "w:rPr" && grandparent && grandparent.tagName === "w:pPr") {
          parent.removeChild(ins);
          const hasElChildren = Array.from(parent.childNodes).some(
            (n) => n.nodeType === 1
          );
          if (!hasElChildren && (!parent.attributes || parent.attributes.length === 0)) {
            grandparent.removeChild(parent);
          }
          const pEl = grandparent.parentNode;
          if (pEl && pEl.tagName === "w:p") {
            rejected_mark_hosts.push(pEl);
          }
          continue;
        }
        parent.removeChild(ins);
      }
      this._resolve_rejected_mark_hosts(rejected_mark_hosts);
      const pNodes = findAllDescendants(root_element, "w:p");
      for (const p of pNodes) {
        if (is_in_inactive_mc_fallback(p)) continue;
        const pPr = findChild(p, "w:pPr");
        if (pPr) {
          const rPr = findChild(pPr, "w:rPr");
          const delMark = rPr ? findChild(rPr, "w:del") : null;
          if (rPr && delMark) {
            rPr.removeChild(delMark);
            const allChildren = Array.from(p.childNodes);
            const delNodes2 = allChildren.filter(
              (c) => c.nodeType === 1 && c.tagName === "w:del"
            );
            if (delNodes2.length > 0) {
              const lastDel = delNodes2[delNodes2.length - 1];
              const lastDelIdx = allChildren.indexOf(lastDel);
              const trailingChildren = allChildren.slice(lastDelIdx + 1);
              const hasContent = trailingChildren.some(
                (c) => c.nodeType === 1 && (c.tagName === "w:r" || c.tagName === "w:sdt" || c.getElementsByTagName("w:t").length > 0)
              );
              if (hasContent && p.parentNode) {
                const doc = p.ownerDocument;
                const newP = doc.createElement("w:p");
                const newPPr = pPr.cloneNode(true);
                const newRPr = findChild(newPPr, "w:rPr");
                if (newRPr) {
                  const dm = findChild(newRPr, "w:del");
                  if (dm) newRPr.removeChild(dm);
                }
                newP.appendChild(newPPr);
                for (const c of trailingChildren) {
                  p.removeChild(c);
                  newP.appendChild(c);
                }
                p.parentNode.insertBefore(newP, p.nextSibling);
              }
            }
          }
        }
      }
      const delNodes = findAllDescendants(root_element, "w:del");
      for (const d of delNodes) {
        if (is_in_inactive_mc_fallback(d)) continue;
        const parent = d.parentNode;
        if (!parent) continue;
        if (parent.tagName === "w:trPr") {
          parent.removeChild(d);
          continue;
        }
        const delTexts = Array.from(d.getElementsByTagName("w:delText"));
        for (const dt of delTexts) {
          const t = d.ownerDocument.createElement("w:t");
          t.textContent = dt.textContent;
          if (dt.hasAttribute("xml:space"))
            t.setAttribute("xml:space", "preserve");
          dt.parentNode?.replaceChild(t, dt);
        }
        while (d.firstChild) {
          parent.insertBefore(d.firstChild, d);
        }
        parent.removeChild(d);
      }
    }
    this._prune_empty_paragraph_properties();
    this._sync_fallbacks();
  }
  /**
   * Removes paragraph-mark property containers that resolving a tracked
   * paragraph mark left empty: `<w:pPr><w:rPr/></w:pPr>` becomes nothing.
   * Only an inner `w:rPr` (whose only job was to carry the mark) and then an
   * empty `w:pPr` go; a container with any child or attribute stays. Called
   * at the end of every accept/reject path (Python twin).
   */
  _prune_empty_paragraph_properties() {
    const isEmpty = (el) => !Array.from(el.childNodes).some((n) => n.nodeType === 1) && el.attributes.length === 0;
    for (const root of this._revision_roots()) {
      for (const ppr of findAllDescendants(root, "w:pPr")) {
        const rpr = findChild(ppr, "w:rPr");
        if (rpr && isEmpty(rpr)) ppr.removeChild(rpr);
        const parent = ppr.parentNode;
        if (parent && parent.tagName === "w:p" && isEmpty(ppr)) parent.removeChild(ppr);
      }
    }
  }
  _resolve_rejected_mark_hosts(rejected_mark_hosts) {
    if (rejected_mark_hosts.length === 0) return;
    const unique_hosts = [];
    const seen = /* @__PURE__ */ new Set();
    for (const h of rejected_mark_hosts) {
      if (!seen.has(h)) {
        seen.add(h);
        unique_hosts.push(h);
      }
    }
    const contentTags = /* @__PURE__ */ new Set([
      "w:r",
      "w:del",
      "w:ins",
      "w:sdt",
      "w:hyperlink",
      "w:fldSimple",
      "w:smartTag",
      "w:oMath",
      "w:oMathPara"
    ]);
    const hasContent = (pEl) => {
      for (const child of Array.from(pEl.childNodes)) {
        if (child.nodeType !== 1) continue;
        const el = child;
        if (el.tagName === "w:pPr") continue;
        if (contentTags.has(el.tagName)) return true;
        for (const tag of contentTags) {
          if (el.getElementsByTagName(tag).length > 0) return true;
        }
      }
      return false;
    };
    const surviving_hosts = [];
    for (const host of unique_hosts) {
      const parent = host.parentNode;
      if (!parent) continue;
      if (!hasContent(host)) {
        if (!this._is_last_paragraph_in_cell(host)) {
          const nonPPr = Array.from(host.childNodes).filter(
            (c) => c.nodeType === 1 && c.tagName !== "w:pPr"
          );
          if (nonPPr.length > 0) {
            let nxt = getNextElement(host);
            while (nxt && nxt.tagName !== "w:p") nxt = getNextElement(nxt);
            let prev = getPreviousElement(host);
            while (prev && prev.tagName !== "w:p") prev = getPreviousElement(prev);
            if (nxt) {
              const nxtPPr = findChild(nxt, "w:pPr");
              const refChild = nxtPPr ? nxtPPr.nextSibling : nxt.firstChild;
              for (const c of nonPPr) {
                host.removeChild(c);
                nxt.insertBefore(c, refChild);
              }
            } else if (prev) {
              for (const c of nonPPr) {
                host.removeChild(c);
                prev.appendChild(c);
              }
            }
          }
          parent.removeChild(host);
        }
      } else {
        surviving_hosts.push(host);
      }
    }
    for (const host of surviving_hosts.reverse()) {
      const parent = host.parentNode;
      if (!parent) continue;
      let nxt = getNextElement(host);
      while (nxt && nxt.tagName !== "w:p") nxt = getNextElement(nxt);
      if (nxt) {
        const nxtPPr = findChild(nxt, "w:pPr");
        const nxtRPr = nxtPPr ? findChild(nxtPPr, "w:rPr") : null;
        if (nxtRPr) {
          const marks = Array.from(nxtRPr.childNodes).filter(
            (c) => c.nodeType === 1 && (c.tagName === "w:ins" || c.tagName === "w:del")
          );
          if (marks.length > 0) {
            const doc = host.ownerDocument;
            let hostPPr = findChild(host, "w:pPr");
            if (!hostPPr) {
              hostPPr = doc.createElement("w:pPr");
              host.insertBefore(hostPPr, host.firstChild);
            }
            let hostRPr = findChild(hostPPr, "w:rPr");
            if (!hostRPr) {
              hostRPr = doc.createElement("w:rPr");
              hostPPr.appendChild(hostRPr);
            }
            for (let m = marks.length - 1; m >= 0; m--) {
              nxtRPr.removeChild(marks[m]);
              hostRPr.insertBefore(marks[m], hostRPr.firstChild);
            }
          }
        }
        for (const child of Array.from(nxt.childNodes)) {
          if (child.nodeType === 1 && child.tagName === "w:pPr") {
            continue;
          }
          nxt.removeChild(child);
          host.appendChild(child);
        }
        parent.removeChild(nxt);
      } else {
        let prev = getPreviousElement(host);
        while (prev && prev.tagName !== "w:p") prev = getPreviousElement(prev);
        if (prev && !this._is_last_paragraph_in_cell(host)) {
          for (const child of Array.from(host.childNodes)) {
            if (child.nodeType === 1 && child.tagName === "w:pPr") {
              continue;
            }
            host.removeChild(child);
            prev.appendChild(child);
          }
          parent.removeChild(host);
        }
      }
    }
  }
  /**
   * Rejects one tracked paragraph restyle: replaces the paragraph's current
   * <w:pPr> with the ORIGINAL properties snapshot the <w:pPrChange> carries
   * (QA 2026-07-23 F1a). An empty snapshot means the paragraph originally
   * had no pPr at all, so the pPr is removed outright.
   */
  _revert_ppr_change(ppc) {
    const pPr = ppc.parentNode;
    if (!pPr || pPr.tagName !== "w:pPr") return;
    const host_p = pPr.parentNode;
    if (!host_p) return;
    const original = findChild(ppc, "w:pPr");
    if (original) {
      const restored = original.cloneNode(true);
      const has_children = Array.from(restored.childNodes).some(
        (n) => n.nodeType === 1
      );
      if (has_children) {
        host_p.replaceChild(restored, pPr);
      } else {
        host_p.removeChild(pPr);
      }
    } else {
      host_p.removeChild(pPr);
    }
  }
  /**
   * Rejects a run/section format-only tracked change (w:rPrChange /
   * w:sectPrChange): the change element's single child stores the ORIGINAL
   * properties — swap them into the live properties container
   * (QA round 3, finding 2.2).
   */
  _revert_props_change(change) {
    const parent = change.parentNode;
    if (!parent) return;
    const stored = Array.from(change.childNodes).find(
      (n) => n.nodeType === 1
    );
    parent.removeChild(change);
    const preserved = PROPS_REVERT_PRESERVED_CHILDREN[parent.tagName];
    for (const child of Array.from(parent.childNodes)) {
      if (child.nodeType !== 1) continue;
      const el = child;
      if (el.tagName === "w:rPr" && (findChild(el, "w:ins") || findChild(el, "w:del"))) {
        continue;
      }
      if (preserved?.has(el.tagName)) continue;
      parent.removeChild(child);
    }
    if (stored) {
      for (const child of Array.from(stored.childNodes)) {
        if (child.nodeType !== 1) continue;
        parent.appendChild(child.cloneNode(true));
      }
    }
  }
  _getNextId() {
    this.current_id++;
    return this.current_id.toString();
  }
  _create_track_change_tag(tagName, author = "", reuseId = null) {
    const xmlDoc = this.doc.part._element.ownerDocument;
    const tag = xmlDoc.createElement(tagName);
    const wid = reuseId !== null ? reuseId : this._getNextId();
    tag.setAttribute("w:id", wid);
    tag.setAttribute("w:author", author || this.author);
    tag.setAttribute("w:date", this.timestamp);
    tag.setAttribute("w16du:dateUtc", this.timestamp);
    return tag;
  }
  _set_text_content(element, text) {
    element.textContent = text;
    if (text.trim() !== text) {
      element.setAttribute("xml:space", "preserve");
    }
  }
  /**
   * Appends `text` to a w:r. A page break projects as U+000C, which XML cannot
   * store, so it is written back as the w:br it came from.
   */
  _append_run_text(run, text) {
    const xmlDoc = run.ownerDocument;
    const pieces = text.split(PAGE_BREAK_TOKEN);
    pieces.forEach((piece, i2) => {
      if (i2 > 0) {
        const br = xmlDoc.createElement("w:br");
        br.setAttribute("w:type", "page");
        run.appendChild(br);
      }
      if (piece || pieces.length === 1) {
        const t = xmlDoc.createElement("w:t");
        this._set_text_content(t, piece);
        run.appendChild(t);
      }
    });
  }
  /**
   * Walks `element` to its XML root element. Word (and LibreOffice, which
   * refuses to LOAD such files) only supports comment ranges in the main
   * document story ("w:document") — never in headers, footers, footnotes or
   * endnotes (QA 2026-07-18 H4/C1).
   */
  _comment_anchor_in_main_story(element) {
    let root = element;
    while (root) {
      if (root.tagName === QN_W_TXBXCONTENT) return false;
      if (!root.parentNode || root.parentNode.nodeType !== 1) break;
      root = root.parentNode;
    }
    return root.tagName === "w:document";
  }
  /**
   * When the anchor lives outside the main document story, records a
   * user-visible warning and returns true (caller must skip the comment).
   * The tracked change itself still applies — only the bubble is dropped.
   */
  _skip_comment_outside_main_story(element, text) {
    if (this._comment_anchor_in_main_story(element)) return false;
    let story;
    let root = element;
    while (root) {
      if (root.tagName === QN_W_TXBXCONTENT) {
        story = "textbox";
        break;
      }
      if (!root.parentNode || root.parentNode.nodeType !== 1) break;
      root = root.parentNode;
    }
    if (!story) {
      story = {
        "w:ftr": "footer",
        "w:hdr": "header",
        "w:footnotes": "footnote",
        "w:endnotes": "endnote"
      }[root.tagName] || "non-body";
    }
    const msg = `- Warning: the comment "${text.substring(0, 60)}" was NOT attached: Word does not support comments inside a ${story} part, and writing one produces a document other applications cannot open. The tracked change itself was applied.`;
    this.skipped_details.push(msg);
    console.error(
      `Comment anchor outside main story; comment dropped (story=${story})`
    );
    return true;
  }
  /**
   * Attaches a comment that wraps a contiguous range within a single paragraph.
   * start_element and end_element must both be direct children of parent_element
   * and start_element must come before (or equal) end_element in document order.
   * Ported from Python `RedlineEngine._attach_comment`.
   *
   * Returns the id of the comment it created, or null when nothing was written
   * (empty text, a missing element, an anchor outside the main story). Callers
   * that only want the side effect can keep ignoring it.
   */
  _attach_comment(parent_element, start_element, end_element, comment) {
    let first_id = null;
    for (const entry of comment_entries(comment)) {
      const id = this._attach_one_comment(parent_element, start_element, end_element, entry.text, entry.author);
      first_id = first_id ?? id;
    }
    return first_id;
  }
  _attach_one_comment(parent_element, start_element, end_element, text, author) {
    if (!text) return null;
    if (!parent_element || !start_element || !end_element) return null;
    if (this._skip_comment_outside_main_story(parent_element, text)) return null;
    const comment_id = this.comments_manager.addComment(
      author || this.author,
      text,
      null,
      this.timestamp
    );
    const xmlDoc = parent_element.ownerDocument;
    const range_start = xmlDoc.createElement("w:commentRangeStart");
    range_start.setAttribute("w:id", comment_id);
    const range_end = xmlDoc.createElement("w:commentRangeEnd");
    range_end.setAttribute("w:id", comment_id);
    const ref_run = xmlDoc.createElement("w:r");
    const rPr = xmlDoc.createElement("w:rPr");
    const rStyle = xmlDoc.createElement("w:rStyle");
    rStyle.setAttribute("w:val", "CommentReference");
    rPr.appendChild(rStyle);
    ref_run.appendChild(rPr);
    const ref = xmlDoc.createElement("w:commentReference");
    ref.setAttribute("w:id", comment_id);
    ref_run.appendChild(ref);
    parent_element.insertBefore(range_start, start_element);
    const after_end = end_element.nextSibling;
    if (after_end) {
      parent_element.insertBefore(range_end, after_end);
      parent_element.insertBefore(ref_run, range_end.nextSibling);
    } else {
      parent_element.appendChild(range_end);
      parent_element.appendChild(ref_run);
    }
    return comment_id;
  }
  /**
   * commented_change_granularity="word": anchors each commented edit's ONE
   * comment from its first fragment to its last, in document order. The range
   * markers go beside the outermost fragments, outside every w:ins/w:del, so
   * rejecting any single fragment leaves the rest of the anchor — and the
   * comment with its replies — in place. A group with any failed or skipped
   * fragment gets no comment: that edit already reports as skipped. Revision
   * ids are numbered per part (issue #114), so each group is looked up only in
   * the part its edit resolved into, through one id index per part rather
   * than one walk per group. Python twin.
   */
  _attach_group_comments(resolved_edits) {
    if (this.commented_change_granularity !== "word") return;
    const groups = /* @__PURE__ */ new Map();
    const comments = /* @__PURE__ */ new Map();
    const failed = /* @__PURE__ */ new Set();
    const owner_ids = /* @__PURE__ */ new Map();
    const owner_id = (o) => {
      if (!owner_ids.has(o)) owner_ids.set(o, owner_ids.size);
      return owner_ids.get(o);
    };
    for (const [edit] of resolved_edits) {
      if (edit._group_comment == null) continue;
      const owner = edit._parent_edit_ref || edit;
      const key = `${owner_id(owner)}:${edit._split_group_id ?? `e${owner_id(edit)}`}`;
      if (!edit._applied_status) {
        failed.add(key);
        continue;
      }
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(edit);
      if (!comments.has(key)) comments.set(key, edit._group_comment);
    }
    if (!comments.size) return;
    const paragraph_of = (el) => {
      let cur = el.parentNode;
      while (cur && cur.tagName !== "w:p") cur = cur.parentNode;
      return cur;
    };
    const ascend = (el, p) => {
      let cur = el;
      while (cur.parentNode && cur.parentNode !== p) cur = cur.parentNode;
      return cur;
    };
    const roots = /* @__PURE__ */ new Map();
    for (const [root, name] of this._story_roots()) roots.set(name, root);
    const indexes = /* @__PURE__ */ new Map();
    for (const [key, comment] of comments) {
      if (failed.has(key)) continue;
      const members = groups.get(key);
      const mapper = members[0]._active_mapper_ref || this.mapper;
      const part_path = mapper.part_name_at(members[0]._resolved_start_idx || 0) || normalize_part_name(this.doc.part.partname);
      if (!indexes.has(part_path)) indexes.set(part_path, _RedlineEngine._revision_marks_by_id(roots.get(part_path)));
      const index = indexes.get(part_path);
      const ids = /* @__PURE__ */ new Set();
      for (const edit of members) {
        for (const rid of [edit._reserved_del_id, edit._reserved_ins_id, ...edit._written_revision_ids || []]) {
          if (rid != null && rid !== "") ids.add(String(rid));
        }
      }
      const marks = [];
      for (const rid of ids) marks.push(...index.get(rid) || []);
      marks.sort((a, b) => a[0] - b[0]);
      if (!marks.length) {
        const preview2 = (comment_text(comment) || "").substring(0, 60);
        this.skipped_details.push(
          `- Warning: the comment "${preview2}" was NOT attached: none of its edit's tracked changes could be located to anchor it. The tracked change itself was applied.`
        );
        continue;
      }
      const first = marks[0][1];
      const last = marks[marks.length - 1][1];
      const first_p = paragraph_of(first);
      const last_p = paragraph_of(last);
      const comment_next_before = this.comments_manager.nextId;
      this._attach_comment_spanning(first_p, ascend(first, first_p), last_p, ascend(last, last_p), comment);
      const owner = members[0]._parent_edit_ref || members[0];
      if (!Array.isArray(owner._minted_comment_ids)) owner._minted_comment_ids = [];
      for (let n = comment_next_before; n < this.comments_manager.nextId; n++) {
        if (!owner._minted_comment_ids.includes(String(n))) owner._minted_comment_ids.push(String(n));
      }
    }
  }
  /** Run-level w:ins/w:del of one part by w:id, with each element's document position. Python twin. */
  static _revision_marks_by_id(root) {
    const index = /* @__PURE__ */ new Map();
    if (!root) return index;
    let position = 0;
    const walk = (el) => {
      for (let child = el.firstChild; child; child = child.nextSibling) {
        if (child.nodeType !== 1) continue;
        const c = child;
        if (c.tagName === "w:ins" || c.tagName === "w:del") {
          position++;
          const parent_tag = c.parentNode?.tagName;
          const in_paragraph = (() => {
            for (let cur = c.parentNode; cur; cur = cur.parentNode) {
              if (cur.tagName === "w:p") return true;
            }
            return false;
          })();
          if (parent_tag !== "w:rPr" && parent_tag !== "w:trPr" && in_paragraph && !is_in_inactive_mc_fallback(c)) {
            const id = c.getAttribute("w:id") || "";
            if (!index.has(id)) index.set(id, []);
            index.get(id).push([position, c]);
          }
        }
        walk(c);
      }
    };
    walk(root);
    return index;
  }
  /**
   * Attaches a comment that spans across two different paragraphs (or other block
   * containers). start_element lives inside start_p, end_element lives inside end_p,
   * and the comment is open from start_element through end_element.
   * Ported from Python `RedlineEngine._attach_comment_spanning`.
   */
  _attach_comment_spanning(start_p, start_el, end_p, end_el, comment) {
    for (const entry of comment_entries(comment)) {
      this._attach_one_comment_spanning(start_p, start_el, end_p, end_el, entry.text, entry.author);
    }
  }
  _attach_one_comment_spanning(start_p, start_el, end_p, end_el, text, author) {
    if (!text) return;
    if (!start_p || !end_p) return;
    if (this._skip_comment_outside_main_story(start_p, text) || this._skip_comment_outside_main_story(end_p, text))
      return;
    const comment_id = this.comments_manager.addComment(
      author || this.author,
      text,
      null,
      this.timestamp
    );
    const xmlDocStart = start_p.ownerDocument;
    const xmlDocEnd = end_p.ownerDocument;
    const range_start = xmlDocStart.createElement("w:commentRangeStart");
    range_start.setAttribute("w:id", comment_id);
    const range_end = xmlDocEnd.createElement("w:commentRangeEnd");
    range_end.setAttribute("w:id", comment_id);
    const ref_run = xmlDocEnd.createElement("w:r");
    const rPr = xmlDocEnd.createElement("w:rPr");
    const rStyle = xmlDocEnd.createElement("w:rStyle");
    rStyle.setAttribute("w:val", "CommentReference");
    rPr.appendChild(rStyle);
    ref_run.appendChild(rPr);
    const ref = xmlDocEnd.createElement("w:commentReference");
    ref.setAttribute("w:id", comment_id);
    ref_run.appendChild(ref);
    start_p.insertBefore(range_start, start_el);
    const after_end = end_el.nextSibling;
    if (after_end) {
      end_p.insertBefore(range_end, after_end);
      end_p.insertBefore(ref_run, range_end.nextSibling);
    } else {
      end_p.appendChild(range_end);
      end_p.appendChild(ref_run);
    }
  }
  /**
   * Inserts `text` as one or more tracked paragraphs anchored relative to
   * either an existing run or a paragraph. Returns:
   *   { first_node, last_p, last_ins, used_block_mode }
   * where:
   *   - first_node: the first <w:ins> (for inline mode) OR the first new <w:p>
   *     (for block mode). The caller uses this for splicing into the DOM and
   *     for anchoring comments.
   *   - last_p: the last new <w:p> created, if any. null when entirely inline.
   *   - last_ins: the last <w:ins> created (inside the last new <w:p>, or the
   *     sole inline ins). Used as the comment's end anchor.
   *   - used_block_mode: true when the first line carried a heading/list style
   *     marker and we created a new paragraph for it (rather than inlining it).
   *
   * Multi-paragraph rules (only when text contains '\n'):
   *   - Each additional line becomes a new <w:p>, inserted after the anchor
   *     paragraph in document order.
   *   - Each new <w:p> gets a copy of the anchor paragraph's <w:pPr> (so list
   *     numbering / indentation are preserved) unless the line itself starts
   *     with a markdown heading or list marker, which overrides the style.
   *   - Each new <w:p> carries a tracked paragraph-break marker
   *     (<w:pPr><w:rPr><w:ins/></w:rPr></w:pPr>) so Word natively tracks the
   *     paragraph break.
   *   - Each new <w:p>'s content is wrapped in a <w:ins>, with inline bold/
   *     italic markdown parsed via _parse_inline_markdown.
   *
   * The first line:
   *   - If it carries a heading / list marker AND we have a paragraph anchor,
   *     we drop into "block mode": no inline <w:ins>; the first line itself
   *     becomes the first new <w:p>.
   *   - Otherwise we emit a single inline <w:ins> for the first line (current
   *     behaviour) and treat the remaining lines as block extensions.
   *
   * Does NOT attach comments; callers handle that.
   */
  /**
   * Is `p_el` a heading in the sense the text projection uses — i.e. does it
   * render with "#" markers?
   *
   * Style NAMES are not enough: real templates declare their heading-ness as
   * <w:outlineLvl> inside styles.xml under a house name ("LegalNum2L1"), which
   * Word honours and a startsWith("Heading") test does not. is_native_heading
   * resolves the style chain, and is the very function the mapper projects
   * with, so the scrub below cannot drift away from what the agent reads.
   */
  _is_native_heading_element(p_el) {
    try {
      const part = this.doc.part || this.doc;
      const [style_cache, default_pstyle] = _get_style_cache(part);
      return is_native_heading(
        { _element: p_el },
        style_cache,
        default_pstyle
      );
    } catch {
      return false;
    }
  }
  _clone_pPr_scrubbing_headings(existing_pPr, source_paragraph = null) {
    const pPr_clone = existing_pPr.cloneNode(true);
    const pStyle_el = findChild(pPr_clone, "w:pStyle");
    if (pStyle_el) {
      const style_val = pStyle_el.getAttribute("w:val");
      if (style_val) {
        const is_heading = style_val.startsWith("Heading") || style_val === "Title" || style_val.replace(/\s+/g, "").startsWith("Heading") || source_paragraph !== null && this._is_native_heading_element(source_paragraph);
        if (is_heading) {
          pPr_clone.removeChild(pStyle_el);
        }
      }
    }
    const outlineLvl_el = findChild(pPr_clone, "w:outlineLvl");
    if (outlineLvl_el) {
      pPr_clone.removeChild(outlineLvl_el);
    }
    const rPr_el = findChild(pPr_clone, "w:rPr");
    if (rPr_el) {
      for (const child of Array.from(rPr_el.childNodes)) {
        if (child.nodeType === 1 && (child.tagName === "w:ins" || child.tagName === "w:del")) {
          rPr_el.removeChild(child);
        }
      }
      const hasRprChildren = Array.from(rPr_el.childNodes).some(
        (n) => n.nodeType === 1
      );
      if (!hasRprChildren && (!rPr_el.attributes || rPr_el.attributes.length === 0)) {
        pPr_clone.removeChild(rPr_el);
      }
    }
    return pPr_clone;
  }
  static _is_pipe_table_row(line) {
    const s = line.trim();
    return s.startsWith("|") && s.endsWith("|") && (s.match(/\|/g) || []).length >= 2;
  }
  static _group_markdown_table_blocks(lines) {
    const grouped = [];
    let idx = 0;
    while (idx < lines.length) {
      if (_RedlineEngine._is_pipe_table_row(lines[idx])) {
        const runRows = [lines[idx].trim()];
        let j = idx + 1;
        while (j < lines.length && (_RedlineEngine._is_pipe_table_row(lines[j]) || lines[j] === "")) {
          if (_RedlineEngine._is_pipe_table_row(lines[j])) {
            runRows.push(lines[j].trim());
          }
          j++;
        }
        if (runRows.length >= 2) {
          grouped.push(runRows.join("\n"));
          idx = j;
          continue;
        }
      }
      grouped.push(lines[idx]);
      idx++;
    }
    return grouped;
  }
  static _is_markdown_pipe_table_block(block) {
    if (!block.includes("\n")) return false;
    const rows = block.split(/\r?\n/).map((ln2) => ln2.trim()).filter(Boolean);
    return rows.length >= 2 && rows.every((r) => _RedlineEngine._is_pipe_table_row(r));
  }
  _build_markdown_table_element(block, reuse_id, anchor_run, xmlDoc, suppress_emphasis) {
    const rawRows = block.split(/\r?\n/).map((ln2) => ln2.trim()).filter(Boolean);
    let parsedRows = rawRows.map(
      (r) => r.slice(1, -1).split("|").map((c) => c.trim())
    );
    let hasHeader = false;
    if (parsedRows.length >= 2 && parsedRows[1].every((c) => c === "" || /^:?-{2,}:?$/.test(c))) {
      hasHeader = true;
      parsedRows = [parsedRows[0], ...parsedRows.slice(2)];
    }
    const numCols = Math.max(1, ...parsedRows.map((r) => r.length));
    const tbl = xmlDoc.createElement("w:tbl");
    const tblPr = xmlDoc.createElement("w:tblPr");
    const tblW = xmlDoc.createElement("w:tblW");
    tblW.setAttribute("w:w", "5000");
    tblW.setAttribute("w:type", "pct");
    tblPr.appendChild(tblW);
    const tblBorders = xmlDoc.createElement("w:tblBorders");
    for (const bName of [
      "top",
      "left",
      "bottom",
      "right",
      "insideH",
      "insideV"
    ]) {
      const bEl = xmlDoc.createElement(`w:${bName}`);
      bEl.setAttribute("w:val", "single");
      bEl.setAttribute("w:sz", "4");
      bEl.setAttribute("w:space", "0");
      bEl.setAttribute("w:color", "BFBFBF");
      tblBorders.appendChild(bEl);
    }
    tblPr.appendChild(tblBorders);
    tbl.appendChild(tblPr);
    const tblGrid = xmlDoc.createElement("w:tblGrid");
    for (let c = 0; c < numCols; c++) {
      tblGrid.appendChild(xmlDoc.createElement("w:gridCol"));
    }
    tbl.appendChild(tblGrid);
    const colPct = String(Math.max(1, Math.floor(5e3 / Math.max(1, numCols))));
    let last_ins = null;
    for (let rIdx = 0; rIdx < parsedRows.length; rIdx++) {
      const rowCells = parsedRows[rIdx];
      const tr = xmlDoc.createElement("w:tr");
      const trPr = xmlDoc.createElement("w:trPr");
      const isHeaderRow = hasHeader && rIdx === 0;
      if (isHeaderRow) {
        trPr.appendChild(xmlDoc.createElement("w:tblHeader"));
      }
      trPr.appendChild(this._create_track_change_tag("w:ins", "", reuse_id));
      tr.appendChild(trPr);
      for (let cIdx = 0; cIdx < numCols; cIdx++) {
        const cellText = rowCells[cIdx] ?? "";
        const tc = xmlDoc.createElement("w:tc");
        const tcPr = xmlDoc.createElement("w:tcPr");
        const tcW = xmlDoc.createElement("w:tcW");
        tcW.setAttribute("w:w", colPct);
        tcW.setAttribute("w:type", "pct");
        tcPr.appendChild(tcW);
        if (isHeaderRow) {
          const shd = xmlDoc.createElement("w:shd");
          shd.setAttribute("w:val", "clear");
          shd.setAttribute("w:color", "auto");
          shd.setAttribute("w:fill", "F2F2F2");
          tcPr.appendChild(shd);
        }
        tc.appendChild(tcPr);
        const p = xmlDoc.createElement("w:p");
        const cellLine = isHeaderRow && cellText && !cellText.startsWith("**") ? `**${cellText}**` : cellText;
        const cellIns = this._build_tracked_ins_for_line(
          cellLine,
          anchor_run,
          reuse_id,
          xmlDoc,
          suppress_emphasis
        );
        if (cellIns) {
          p.appendChild(cellIns);
          last_ins = cellIns;
        }
        tc.appendChild(p);
        tr.appendChild(tc);
      }
      tbl.appendChild(tr);
    }
    return { tbl, last_ins };
  }
  _track_insert_multiline(text, anchor_run, anchor_paragraph, reuse_id, positional_anchor_el = null, suppress_emphasis = false, insert_before = false) {
    if (!text) {
      return {
        first_node: null,
        last_p: null,
        last_ins: null,
        used_block_mode: false
      };
    }
    const xmlDoc = this.doc.part._element.ownerDocument;
    const lines = _RedlineEngine._group_markdown_table_blocks(
      text.split(/[\r\n]+/)
    );
    let current_p = null;
    if (anchor_paragraph !== null) {
      current_p = anchor_paragraph._element;
    } else if (anchor_run !== null) {
      let walker = anchor_run._element;
      while (walker && walker.tagName !== "w:p") {
        walker = walker.parentNode;
      }
      current_p = walker;
    }
    const suffix_nodes = [];
    const relocatable = /* @__PURE__ */ new Set(["w:r", "w:ins", "w:del"]);
    const pos_from_positional = positional_anchor_el && positional_anchor_el.parentNode ? positional_anchor_el : null;
    const pos_from_anchor_run = anchor_run !== null && anchor_run._element.parentNode ? anchor_run._element : null;
    const pos_source = pos_from_positional ?? pos_from_anchor_run;
    const suffix_includes_anchor = insert_before && pos_from_positional === null && pos_from_anchor_run !== null;
    if (current_p !== null && pos_source !== null) {
      let pos_anchor = pos_source;
      while (pos_anchor && pos_anchor.parentNode !== current_p) {
        pos_anchor = pos_anchor.parentNode;
        if (pos_anchor === current_p) {
          pos_anchor = null;
          break;
        }
      }
      if (pos_anchor) {
        let nxt = suffix_includes_anchor ? pos_anchor : pos_anchor.nextSibling;
        while (nxt) {
          if (nxt.nodeType === 1 && relocatable.has(nxt.tagName)) {
            suffix_nodes.push(nxt);
          }
          nxt = nxt.nextSibling;
        }
      }
    } else if (current_p !== null && insert_before) {
      let child = current_p.firstChild;
      while (child) {
        if (child.nodeType === 1 && relocatable.has(child.tagName)) {
          suffix_nodes.push(child);
        }
        child = child.nextSibling;
      }
    }
    while (lines.length > 1 && lines[lines.length - 1] === "" && suffix_nodes.length === 0) {
      lines.pop();
    }
    if (lines.length === 0) {
      return {
        first_node: null,
        last_p: null,
        last_ins: null,
        used_block_mode: false
      };
    }
    const [first_clean, first_style] = this._parse_markdown_style(lines[0]);
    const have_paragraph_context = current_p !== null;
    const have_line_break = /[\r\n]/.test(text);
    const first_is_table = _RedlineEngine._is_markdown_pipe_table_block(lines[0]);
    const block_mode = (first_style !== null || first_is_table) && have_paragraph_context && have_line_break;
    let first_node = null;
    let inline_ins = null;
    if (!block_mode) {
      inline_ins = this._build_tracked_ins_for_line(
        first_clean === lines[0] ? lines[0] : lines[0],
        anchor_run,
        reuse_id,
        xmlDoc,
        suppress_emphasis
      );
      first_node = inline_ins;
    }
    const remaining_lines = block_mode ? lines : lines.slice(1);
    if (remaining_lines.length === 0) {
      return {
        first_node,
        last_p: null,
        last_ins: inline_ins,
        used_block_mode: false
      };
    }
    if (!current_p) {
      return {
        first_node,
        last_p: null,
        last_ins: inline_ins,
        used_block_mode: false
      };
    }
    const parent_body = current_p.parentNode;
    if (!parent_body) {
      return {
        first_node,
        last_p: null,
        last_ins: inline_ins,
        used_block_mode: false
      };
    }
    const insertAfterEl = (newNode, ref) => {
      parent_body.insertBefore(newNode, ref.nextSibling);
    };
    let last_p = null;
    let last_ins = null;
    let after = current_p;
    const has_relocated_suffix = !block_mode && suffix_nodes.length > 0;
    const orig_pilcrow_marks = [];
    if (has_relocated_suffix) {
      let cur_pPr = findChild(current_p, "w:pPr");
      if (!cur_pPr) {
        cur_pPr = xmlDoc.createElement("w:pPr");
        current_p.insertBefore(cur_pPr, current_p.firstChild);
      }
      let cur_rPr = findChild(cur_pPr, "w:rPr");
      if (cur_rPr) {
        for (const child of Array.from(cur_rPr.childNodes)) {
          if (child.nodeType === 1 && (child.tagName === "w:ins" || child.tagName === "w:del")) {
            cur_rPr.removeChild(child);
            orig_pilcrow_marks.push(child);
          }
        }
      } else {
        cur_rPr = xmlDoc.createElement("w:rPr");
        cur_pPr.appendChild(cur_rPr);
      }
      const cur_ins_mark = this._create_track_change_tag("w:ins", "", reuse_id);
      cur_rPr.insertBefore(cur_ins_mark, cur_rPr.firstChild);
    }
    for (let i2 = 0; i2 < remaining_lines.length; i2++) {
      const raw_line = remaining_lines[i2];
      if (_RedlineEngine._is_markdown_pipe_table_block(raw_line)) {
        const { tbl, last_ins: tbl_ins } = this._build_markdown_table_element(
          raw_line,
          reuse_id,
          anchor_run,
          xmlDoc,
          suppress_emphasis
        );
        insertAfterEl(tbl, after);
        after = tbl;
        if (tbl_ins) last_ins = tbl_ins;
        if (!first_node) first_node = tbl;
        continue;
      }
      const [clean_text, style_name] = this._parse_markdown_style(raw_line);
      const new_p = xmlDoc.createElement("w:p");
      if (style_name) {
        this._set_paragraph_style(new_p, style_name);
      } else {
        const existing_pPr = findChild(current_p, "w:pPr");
        if (existing_pPr) {
          const cloned = this._clone_pPr_scrubbing_headings(existing_pPr, current_p);
          if (cloned.attributes.length > 0 || Array.from(cloned.childNodes).some((n) => n.nodeType === 1)) {
            new_p.appendChild(cloned);
          }
        }
      }
      const is_last_line = i2 === remaining_lines.length - 1;
      if (!(has_relocated_suffix && is_last_line)) {
        let pPr = findChild(new_p, "w:pPr");
        if (!pPr) {
          pPr = xmlDoc.createElement("w:pPr");
          new_p.insertBefore(pPr, new_p.firstChild);
        }
        let rPr = findChild(pPr, "w:rPr");
        if (!rPr) {
          rPr = xmlDoc.createElement("w:rPr");
          pPr.appendChild(rPr);
        }
        const ins_mark = this._create_track_change_tag("w:ins", "", reuse_id);
        rPr.insertBefore(ins_mark, rPr.firstChild);
      } else if (orig_pilcrow_marks.length > 0) {
        let pPr = findChild(new_p, "w:pPr");
        if (!pPr) {
          pPr = xmlDoc.createElement("w:pPr");
          new_p.insertBefore(pPr, new_p.firstChild);
        }
        let rPr = findChild(pPr, "w:rPr");
        if (!rPr) {
          rPr = xmlDoc.createElement("w:rPr");
          pPr.appendChild(rPr);
        }
        for (let m = orig_pilcrow_marks.length - 1; m >= 0; m--) {
          rPr.insertBefore(orig_pilcrow_marks[m], rPr.firstChild);
        }
      }
      const content_ins = this._build_tracked_ins_for_line(
        clean_text,
        anchor_run,
        reuse_id,
        xmlDoc,
        suppress_emphasis
      );
      if (content_ins) {
        new_p.appendChild(content_ins);
      }
      insertAfterEl(new_p, after);
      after = new_p;
      last_p = new_p;
      last_ins = content_ins;
      if (!first_node) {
        first_node = new_p;
      }
    }
    if (!block_mode && last_p && suffix_nodes.length > 0) {
      for (const node of suffix_nodes) {
        node.parentNode?.removeChild(node);
        last_p.appendChild(node);
      }
    }
    return { first_node, last_p, last_ins, used_block_mode: block_mode };
  }
  /**
   * Builds a single tracked-insert wrapper (<w:ins>) containing one or more
   * <w:r> elements representing the inline markdown segments of `line_text`.
   * Returns null if line_text is empty.
   */
  _build_tracked_ins_for_line(line_text, anchor_run, reuse_id, xmlDoc, suppress_emphasis = false) {
    if (!line_text && line_text !== "") return null;
    const ins = this._create_track_change_tag("w:ins", "", reuse_id);
    const segments = this._parse_inline_markdown(line_text);
    if (segments.length === 0) {
      return null;
    }
    for (const [segText, segProps] of segments) {
      const r = xmlDoc.createElement("w:r");
      if (anchor_run && anchor_run._element) {
        const anchor_rPr = findChild(anchor_run._element, "w:rPr");
        if (anchor_rPr) {
          const clone = anchor_rPr.cloneNode(true);
          const strip_tags = ["w:vanish", "w:strike", "w:dstrike", "w:i", "w:iCs"];
          if (suppress_emphasis) {
            strip_tags.push("w:b", "w:bCs");
          }
          for (const tag of strip_tags) {
            const found = findChild(clone, tag);
            if (found) clone.removeChild(found);
          }
          const hasCloneChildren = Array.from(clone.childNodes).some(
            (n) => n.nodeType === 1
          );
          if (hasCloneChildren || clone.attributes && clone.attributes.length > 0) {
            r.appendChild(clone);
          }
        }
      }
      this._apply_run_props(r, segProps, false);
      this._append_run_text(r, segText);
      ins.appendChild(r);
    }
    return ins;
  }
  _parse_markdown_style(text) {
    const stripped_text = text.trimStart();
    if (stripped_text.startsWith("#")) {
      let level = 0;
      let temp = stripped_text;
      while (temp.startsWith("#")) {
        level++;
        temp = temp.substring(1);
      }
      if (temp.startsWith(" ")) return [temp.trim(), `Heading ${level}`];
    }
    if (stripped_text.startsWith("* ") || stripped_text.startsWith("- ")) {
      return [stripped_text.substring(2).trim(), "List Paragraph"];
    }
    const match = stripped_text.match(/^1\.\s+/);
    if (match) {
      return [stripped_text.substring(match[0].length).trim(), "List Number"];
    }
    return [text, null];
  }
  /**
   * True when this edit's target or replacement text carries explicit
   * bold/italic markers, making the markers AUTHORITATIVE for the inserted
   * runs' formatting. Replacing `**X**` with `_X_` must yield italic-only
   * text, and replacing `**X**` with `X` must yield plain text — inheriting
   * the replaced span's run properties on top of (or instead of) the
   * requested markers silently produces the wrong document while the report
   * claims success (QA 2026-07-19 F-02). Plain-text edits (no markers on
   * either side) keep inheriting the context style so partial replacements
   * inside a styled span never lose formatting.
   */
  _edit_declares_emphasis(edit) {
    for (const text of [edit?.target_text, edit?.new_text]) {
      if (!text || !text.includes("**") && !text.includes("_")) continue;
      const segments = this._parse_inline_markdown(text);
      if (segments.some(([, props]) => props && Object.keys(props).length > 0)) {
        return true;
      }
    }
    return false;
  }
  _is_escaped(text, pos) {
    let count = 0;
    let p = pos - 1;
    while (p >= 0 && text[p] === "\\") {
      count++;
      p--;
    }
    return count % 2 === 1;
  }
  _unescape_markdown(text) {
    return text.replace(/\\([\\*_])/g, "$1");
  }
  _is_word_char(c) {
    return /[\p{L}\p{N}_]/u.test(c);
  }
  _is_space(c) {
    if (c === "\uFEFF") return false;
    return /^\s$/u.test(c) || c === "\x85" || c >= "" && c <= "";
  }
  /**
   * Returns the character ending immediately before index `pos`, as a whole
   * code point ("" when `pos` is at the start of the string).
   *
   * Python indexes `str` by code point while JavaScript indexes by UTF-16 code
   * unit, so `text[pos - 1]` hands a lone surrogate to the character-class
   * predicates whenever the neighbour is non-BMP: `_is_word_char` then reports
   * false for astral letters and digits and emphasis fires where Python
   * suppresses it. Stepping back over a surrogate pair keeps both engines
   * inspecting the same character.
   */
  _prev_char(text, pos) {
    if (pos <= 0) return "";
    const low = text.charCodeAt(pos - 1);
    if (low >= 56320 && low <= 57343 && pos - 2 >= 0) {
      const high = text.charCodeAt(pos - 2);
      if (high >= 55296 && high <= 56319) {
        return text.slice(pos - 2, pos);
      }
    }
    return text[pos - 1];
  }
  /**
   * Returns the character starting at index `pos`, as a whole code point
   * ("" when `pos` is past the end of the string). Code-point counterpart to
   * `_prev_char`; see there for why raw indexing is not enough.
   */
  _next_char(text, pos) {
    if (pos >= text.length) return "";
    const high = text.charCodeAt(pos);
    if (high >= 55296 && high <= 56319 && pos + 1 < text.length) {
      const low = text.charCodeAt(pos + 1);
      if (low >= 56320 && low <= 57343) {
        return text.slice(pos, pos + 2);
      }
    }
    return text[pos];
  }
  _find_next_emphasis(text) {
    const n = text.length;
    let i2 = 0;
    while (i2 < n) {
      if (i2 + 1 < n && text.substring(i2, i2 + 2) === "**" && !this._is_escaped(text, i2)) {
        if (i2 + 2 < n && text[i2 + 2] !== "*" && !this._is_space(this._next_char(text, i2 + 2))) {
          let j = i2 + 2;
          while (j + 1 < n) {
            if (text.substring(j, j + 2) === "**" && !this._is_escaped(text, j)) {
              if (!this._is_space(this._prev_char(text, j))) {
                const inner = text.substring(i2 + 2, j);
                if (inner && !/^[*]+$/.test(inner)) {
                  return [i2, j + 2, "bold", inner];
                }
              }
              j += 2;
            } else {
              j++;
            }
          }
        }
      }
      if (text[i2] === "_" && !this._is_escaped(text, i2)) {
        const isPrevUnderscore = i2 > 0 && text[i2 - 1] === "_";
        const isNextUnderscore = i2 + 1 < n && text[i2 + 1] === "_";
        const isPrevWord = i2 > 0 && this._is_word_char(this._prev_char(text, i2));
        const isNextSpace = i2 + 1 === n || this._is_space(this._next_char(text, i2 + 1));
        if (!isPrevUnderscore && !isNextUnderscore && !isPrevWord && !isNextSpace) {
          let j = i2 + 1;
          while (j < n) {
            if (text[j] === "_" && !this._is_escaped(text, j)) {
              const isClosePrevSpace = this._is_space(this._prev_char(text, j));
              const isClosePrevUnderscore = text[j - 1] === "_";
              const isCloseNextUnderscore = j + 1 < n && text[j + 1] === "_";
              const isCloseNextWord = j + 1 < n && this._is_word_char(this._next_char(text, j + 1));
              if (!isClosePrevSpace && !isClosePrevUnderscore && !isCloseNextUnderscore && !isCloseNextWord) {
                const inner = text.substring(i2 + 1, j);
                if (inner && !/^[_]+$/.test(inner)) {
                  return [i2, j + 1, "italic", inner];
                }
              }
            }
            j++;
          }
        }
      }
      i2++;
    }
    return null;
  }
  _parse_inline_markdown(text, baseStyle = {}) {
    if (!text) return [];
    const match = this._find_next_emphasis(text);
    if (!match) {
      return [[this._unescape_markdown(text), baseStyle]];
    }
    const [start, end, tagType, innerContent] = match;
    const preText = text.substring(0, start);
    const postText = text.substring(end);
    const results = [];
    if (preText) {
      results.push([this._unescape_markdown(preText), baseStyle]);
    }
    const newStyle = { ...baseStyle };
    if (tagType === "bold") {
      newStyle.bold = true;
    } else {
      newStyle.italic = true;
    }
    results.push(...this._parse_inline_markdown(innerContent, newStyle));
    results.push(...this._parse_inline_markdown(postText, baseStyle));
    return results;
  }
  static CT_RPR_ORDER = [
    "w:ins",
    "w:del",
    "w:moveFrom",
    "w:moveTo",
    "w:rStyle",
    "w:rFonts",
    "w:b",
    "w:bCs",
    "w:i",
    "w:iCs",
    "w:caps",
    "w:smallCaps",
    "w:strike",
    "w:dstrike",
    "w:outline",
    "w:shadow",
    "w:emboss",
    "w:imprint",
    "w:noProof",
    "w:snapToGrid",
    "w:vanish",
    "w:webHidden",
    "w:color",
    "w:spacing",
    "w:w",
    "w:kern",
    "w:position",
    "w:sz",
    "w:szCs",
    "w:highlight",
    "w:u",
    "w:effect",
    "w:bdr",
    "w:shd",
    "w:fitText",
    "w:vertAlign",
    "w:rtl",
    "w:cs",
    "w:em",
    "w:lang",
    "w:eastAsianLayout",
    "w:specVanish",
    "w:oMath",
    "w:rPrChange"
  ];
  _insert_rpr_child(rPr, child) {
    const targetRank = _RedlineEngine.CT_RPR_ORDER.indexOf(child.tagName);
    if (targetRank === -1) {
      rPr.appendChild(child);
      return;
    }
    for (const existing of Array.from(rPr.childNodes)) {
      if (existing.nodeType !== 1) continue;
      const existingRank = _RedlineEngine.CT_RPR_ORDER.indexOf(
        existing.tagName
      );
      if (existingRank > targetRank || existingRank === -1) {
        rPr.insertBefore(child, existing);
        return;
      }
    }
    rPr.appendChild(child);
  }
  _apply_run_props(runElement, props, suppressInherited = false) {
    if (!props) {
      if (!suppressInherited) return;
      props = {};
    }
    let rPr = findChild(runElement, "w:rPr");
    const hasAnyProp = props.bold || props.italic || props.underline || props.strike || props.color;
    if (!rPr && (hasAnyProp || suppressInherited)) {
      const doc = runElement.ownerDocument;
      rPr = doc.createElement("w:rPr");
      runElement.insertBefore(rPr, runElement.firstChild);
    }
    if (rPr) {
      const doc = runElement.ownerDocument;
      if (props.bold) {
        let b = findChild(rPr, "w:b");
        if (!b) {
          b = doc.createElement("w:b");
          this._insert_rpr_child(rPr, b);
        }
        b.setAttribute("w:val", "1");
      } else if (suppressInherited) {
        for (const tag of ["w:b", "w:bCs"]) {
          const el = findChild(rPr, tag);
          if (el) rPr.removeChild(el);
        }
      }
      if (props.italic) {
        let i2 = findChild(rPr, "w:i");
        if (!i2) {
          i2 = doc.createElement("w:i");
          this._insert_rpr_child(rPr, i2);
        }
        i2.setAttribute("w:val", "1");
      } else if (suppressInherited) {
        for (const tag of ["w:i", "w:iCs"]) {
          const el = findChild(rPr, tag);
          if (el) rPr.removeChild(el);
        }
      }
      if (props.strike) {
        let strike = findChild(rPr, "w:strike");
        if (!strike) {
          strike = doc.createElement("w:strike");
          this._insert_rpr_child(rPr, strike);
        }
      }
      if (props.underline) {
        let u = findChild(rPr, "w:u");
        if (!u) {
          u = doc.createElement("w:u");
          this._insert_rpr_child(rPr, u);
        }
        u.setAttribute(
          "w:val",
          typeof props.underline === "string" ? props.underline : "single"
        );
      }
      if (props.color) {
        let color = findChild(rPr, "w:color");
        if (!color) {
          color = doc.createElement("w:color");
          this._insert_rpr_child(rPr, color);
        }
        color.setAttribute("w:val", String(props.color).replace(/^#/, ""));
      }
      const hasElChildren = Array.from(rPr.childNodes).some(
        (n) => n.nodeType === 1
      );
      if (!hasElChildren && (!rPr.attributes || rPr.attributes.length === 0)) {
        runElement.removeChild(rPr);
      }
    }
  }
  /**
   * Replaces (or creates) a paragraph's <w:pPr> with a single <w:pStyle> entry
   * pointing at `style_name`. Strips any existing pPr to avoid layering a new
   * heading style on top of a previous list/heading configuration.
   *
   * In Python, the style id is resolved via doc.styles[style_name].style_id and
   * falls back to stripping spaces. Node has no equivalent style cache exposed
   * on `doc`, so we always use the simple "strip spaces" fallback: "Heading 1"
   * becomes the style id "Heading1", "List Number" becomes "ListNumber", etc.
   * This matches python-docx's default style-id convention for the built-in
   * paragraph styles and is what Word writes by default.
   */
  _set_paragraph_style(p_element, style_name, track_change_id = null) {
    const xmlDoc = p_element.ownerDocument;
    const existing_pPr = findChild(p_element, "w:pPr");
    if (existing_pPr) {
      p_element.removeChild(existing_pPr);
    }
    const pPr = xmlDoc.createElement("w:pPr");
    const pStyle = xmlDoc.createElement("w:pStyle");
    const style_id = style_name.replace(/\s+/g, "");
    pStyle.setAttribute("w:val", style_id);
    pPr.appendChild(pStyle);
    if (style_id === "ListParagraph") {
      const bullet_num_id = this._ensure_bullet_num_id();
      if (bullet_num_id) {
        const numPr = xmlDoc.createElement("w:numPr");
        const ilvl = xmlDoc.createElement("w:ilvl");
        ilvl.setAttribute("w:val", "0");
        const numId = xmlDoc.createElement("w:numId");
        numId.setAttribute("w:val", bullet_num_id);
        numPr.appendChild(ilvl);
        numPr.appendChild(numId);
        pPr.appendChild(numPr);
      }
    }
    if (track_change_id !== null) {
      const change = this._create_track_change_tag(
        "w:pPrChange",
        "",
        track_change_id
      );
      const original = existing_pPr ? existing_pPr.cloneNode(true) : xmlDoc.createElement("w:pPr");
      const old_change = findChild(original, "w:pPrChange");
      if (old_change) original.removeChild(old_change);
      change.appendChild(original);
      pPr.appendChild(change);
    }
    p_element.insertBefore(pPr, p_element.firstChild);
  }
  // OPC plumbing for word/numbering.xml (created on demand for F5 bullets).
  static _NUMBERING_CT = "application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml";
  static _NUMBERING_RT = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering";
  /**
   * Returns the w:numId of a bullet numbering definition, creating whatever
   * is missing (QA 2026-07-23 F5a/b):
   *   - word/numbering.xml exists with a bullet abstractNum → reuse the
   *     first w:num referencing it (minting a w:num if none does);
   *   - word/numbering.xml exists without one → add a minimal single-level
   *     bullet abstractNum + num;
   *   - no word/numbering.xml → create the part (with [Content_Types].xml
   *     override + document relationship) holding a minimal bullet
   *     definition.
   * Invalidates the package-level numbering cache so projections resolve
   * the fresh numId immediately.
   */
  _ensure_bullet_num_id() {
    const pkg = this.doc.pkg;
    const w_ns = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
    const bullet_lvl_xml = `<w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="\uF0B7"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="720" w:hanging="360"/></w:pPr><w:rPr><w:rFonts w:ascii="Symbol" w:hAnsi="Symbol" w:hint="default"/></w:rPr></w:lvl>`;
    let part = pkg.parts.find(
      (p) => String(p.partname).replace(/^\//, "") === "word/numbering.xml"
    );
    if (!part) {
      const xml = `<w:numbering xmlns:w="${w_ns}"><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="singleLevel"/>` + bullet_lvl_xml + `</w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`;
      try {
        part = pkg.addPart(
          "/word/numbering.xml",
          _RedlineEngine._NUMBERING_CT,
          xml
        );
        this.doc.relateTo(part, _RedlineEngine._NUMBERING_RT);
      } catch (e) {
        console.error("Failed to create word/numbering.xml", e);
        return null;
      }
      delete pkg._adeu_numbering_cache;
      delete pkg._adeu_numbering_defs;
      return "1";
    }
    const root = part._element;
    const abstracts = findAllDescendants(root, "w:abstractNum");
    const nums = findAllDescendants(root, "w:num");
    let bullet_abstract = null;
    for (const abs of abstracts) {
      const a_id = abs.getAttribute("w:abstractNumId");
      if (a_id === null) continue;
      for (const lvl2 of findAllDescendants(abs, "w:lvl")) {
        if ((lvl2.getAttribute("w:ilvl") || "0") !== "0") continue;
        const fmt = findChild(lvl2, "w:numFmt");
        if (fmt && fmt.getAttribute("w:val") === "bullet") {
          bullet_abstract = a_id;
        }
        break;
      }
      if (bullet_abstract !== null) break;
    }
    let max_num_id = 0;
    for (const num2 of nums) {
      const nid = parseInt(num2.getAttribute("w:numId") || "0", 10);
      if (!isNaN(nid) && nid > max_num_id) max_num_id = nid;
    }
    const xmlDoc = root.ownerDocument;
    if (bullet_abstract !== null) {
      for (const num3 of nums) {
        const ref3 = findChild(num3, "w:abstractNumId");
        if (ref3 && ref3.getAttribute("w:val") === bullet_abstract) {
          const nid = num3.getAttribute("w:numId");
          if (nid && nid !== "0") return nid;
        }
      }
      const num2 = xmlDoc.createElement("w:num");
      num2.setAttribute("w:numId", String(max_num_id + 1));
      const ref2 = xmlDoc.createElement("w:abstractNumId");
      ref2.setAttribute("w:val", bullet_abstract);
      num2.appendChild(ref2);
      root.appendChild(num2);
      delete pkg._adeu_numbering_cache;
      delete pkg._adeu_numbering_defs;
      return String(max_num_id + 1);
    }
    let max_abs_id = -1;
    for (const abs of abstracts) {
      const aid = parseInt(abs.getAttribute("w:abstractNumId") || "-1", 10);
      if (!isNaN(aid) && aid > max_abs_id) max_abs_id = aid;
    }
    const abstract = xmlDoc.createElement("w:abstractNum");
    abstract.setAttribute("w:abstractNumId", String(max_abs_id + 1));
    const mlt = xmlDoc.createElement("w:multiLevelType");
    mlt.setAttribute("w:val", "singleLevel");
    abstract.appendChild(mlt);
    const lvl = xmlDoc.createElement("w:lvl");
    lvl.setAttribute("w:ilvl", "0");
    const start = xmlDoc.createElement("w:start");
    start.setAttribute("w:val", "1");
    lvl.appendChild(start);
    const numFmt = xmlDoc.createElement("w:numFmt");
    numFmt.setAttribute("w:val", "bullet");
    lvl.appendChild(numFmt);
    const lvlText = xmlDoc.createElement("w:lvlText");
    lvlText.setAttribute("w:val", "\uF0B7");
    lvl.appendChild(lvlText);
    const lvlJc = xmlDoc.createElement("w:lvlJc");
    lvlJc.setAttribute("w:val", "left");
    lvl.appendChild(lvlJc);
    const lvl_pPr = xmlDoc.createElement("w:pPr");
    const ind = xmlDoc.createElement("w:ind");
    ind.setAttribute("w:left", "720");
    ind.setAttribute("w:hanging", "360");
    lvl_pPr.appendChild(ind);
    lvl.appendChild(lvl_pPr);
    const lvl_rPr = xmlDoc.createElement("w:rPr");
    const rFonts = xmlDoc.createElement("w:rFonts");
    rFonts.setAttribute("w:ascii", "Symbol");
    rFonts.setAttribute("w:hAnsi", "Symbol");
    rFonts.setAttribute("w:hint", "default");
    lvl_rPr.appendChild(rFonts);
    lvl.appendChild(lvl_rPr);
    abstract.appendChild(lvl);
    const first_num = nums.find((n) => n.parentNode === root) || null;
    if (first_num) root.insertBefore(abstract, first_num);
    else root.appendChild(abstract);
    const num = xmlDoc.createElement("w:num");
    num.setAttribute("w:numId", String(max_num_id + 1));
    const ref = xmlDoc.createElement("w:abstractNumId");
    ref.setAttribute("w:val", String(max_abs_id + 1));
    num.appendChild(ref);
    root.appendChild(num);
    delete pkg._adeu_numbering_cache;
    delete pkg._adeu_numbering_defs;
    return String(max_num_id + 1);
  }
  _anchor_reply_comment(parent_id, new_id) {
    const docEl = this.doc.part._element.ownerDocument;
    const starts = findAllDescendants(
      this.doc.element,
      "w:commentRangeStart"
    ).filter((n) => n.getAttribute("w:id") === parent_id);
    if (starts.length === 0) return;
    const parent_start = starts[0];
    const new_start = docEl.createElement("w:commentRangeStart");
    new_start.setAttribute("w:id", new_id);
    insertAfter(new_start, parent_start);
    const ends = findAllDescendants(
      this.doc.element,
      "w:commentRangeEnd"
    ).filter((n) => n.getAttribute("w:id") === parent_id);
    if (ends.length === 0) return;
    const parent_end = ends[0];
    const parent_refs = findAllDescendants(
      this.doc.element,
      "w:commentReference"
    ).filter((n) => n.getAttribute("w:id") === parent_id);
    let insertion_point = parent_end;
    if (parent_refs.length > 0) {
      const ref_el = parent_refs[0];
      if (ref_el.parentNode && ref_el.parentNode.tagName === "w:r") {
        insertion_point = ref_el.parentNode;
      }
    }
    const new_end = docEl.createElement("w:commentRangeEnd");
    new_end.setAttribute("w:id", new_id);
    insertAfter(new_end, insertion_point);
    const ref_run = docEl.createElement("w:r");
    const rPr = docEl.createElement("w:rPr");
    const rStyle = docEl.createElement("w:rStyle");
    rStyle.setAttribute("w:val", "CommentReference");
    rPr.appendChild(rStyle);
    ref_run.appendChild(rPr);
    const ref = docEl.createElement("w:commentReference");
    ref.setAttribute("w:id", new_id);
    ref_run.appendChild(ref);
    insertAfter(ref_run, new_end);
  }
  /** Returns how many comment BODIES were deleted. A comment wrapping a
   *  change that is being removed loses its anchor AND its body, whoever
   *  authored it — keeping the body while stripping the anchors leaves an
   *  orphaned, invisible comment in word/comments.xml, which is silent data
   *  loss (QA round 3, finding 1.1/3.4; Python-engine parity). Callers that
   *  must PRESERVE comments (accept of an insertion, reject of a deletion —
   *  the wrapped text survives) simply do not call this. Deletions are
   *  counted so apply_review_actions' comments-before/after diff reports
   *  each removal by id. */
  _clean_wrapping_comments(element) {
    let deleted = 0;
    let first_node = element;
    while (true) {
      const prev2 = getPreviousElement(first_node);
      if (prev2 && (prev2.tagName === "w:ins" || prev2.tagName === "w:del")) {
        first_node = prev2;
      } else {
        break;
      }
    }
    let last_node = element;
    while (true) {
      const nxt2 = getNextElement(last_node);
      if (nxt2 && (nxt2.tagName === "w:ins" || nxt2.tagName === "w:del")) {
        last_node = nxt2;
      } else {
        break;
      }
    }
    const starts_to_remove = [];
    let prev = getPreviousElement(first_node);
    while (prev) {
      if (prev.tagName === "w:commentRangeStart") {
        starts_to_remove.push(prev);
        prev = getPreviousElement(prev);
      } else if (prev.tagName === "w:rPr" || prev.tagName === "w:pPr") {
        prev = getPreviousElement(prev);
      } else {
        break;
      }
    }
    const ends_to_remove = [];
    let nxt = getNextElement(last_node);
    while (nxt) {
      if (nxt.tagName === "w:commentRangeEnd") {
        ends_to_remove.push(nxt);
        nxt = getNextElement(nxt);
      } else if (nxt.tagName === "w:r" && findAllDescendants(nxt, "w:commentReference").length > 0) {
        ends_to_remove.push(nxt);
        nxt = getNextElement(nxt);
      } else if (nxt.tagName === "w:commentReference") {
        ends_to_remove.push(nxt);
        nxt = getNextElement(nxt);
      } else {
        break;
      }
    }
    const end_ids = /* @__PURE__ */ new Set();
    for (const e of ends_to_remove) {
      if (e.tagName === "w:commentRangeEnd") {
        const eid = e.getAttribute("w:id");
        if (eid) end_ids.add(eid);
      } else {
        let ref = findAllDescendants(e, "w:commentReference")[0];
        if (!ref && e.tagName === "w:commentReference") ref = e;
        if (ref) {
          const eid = ref.getAttribute("w:id");
          if (eid) end_ids.add(eid);
        }
      }
    }
    for (const s of starts_to_remove) {
      const c_id = s.getAttribute("w:id");
      if (c_id && end_ids.has(c_id)) {
        this.comments_manager.deleteComment(c_id);
        deleted++;
        if (s.parentNode) s.parentNode.removeChild(s);
        for (const e of ends_to_remove) {
          let e_id = null;
          if (e.tagName === "w:commentRangeEnd") {
            e_id = e.getAttribute("w:id");
          } else {
            let ref = findAllDescendants(e, "w:commentReference")[0];
            if (!ref && e.tagName === "w:commentReference") ref = e;
            if (ref) e_id = ref.getAttribute("w:id");
          }
          if (e_id === c_id && e.parentNode) {
            e.parentNode.removeChild(e);
          }
        }
      }
    }
    return deleted;
  }
  /** Returns how many comment bodies were deleted. */
  _delete_comments_in_element(element) {
    let deleted = 0;
    const refs = findAllDescendants(element, "w:commentReference");
    for (const ref of refs) {
      const c_id = ref.getAttribute("w:id");
      if (c_id) {
        this.comments_manager.deleteComment(c_id);
        deleted++;
        for (const tag of ["w:commentRangeStart", "w:commentRangeEnd"]) {
          const nodes = findAllDescendants(this.doc.element, tag);
          for (const node of nodes) {
            if (node.getAttribute("w:id") === c_id && node.parentNode) {
              node.parentNode.removeChild(node);
            }
          }
        }
      }
    }
    return deleted;
  }
  /** [intersecting, at_start, at_end] control stacks for a changed range. */
  _control_gate_context(mapper, start, length) {
    const intersecting = typeof mapper?.controls_intersecting === "function" ? mapper.controls_intersecting(start, length) : [];
    const at_start = typeof mapper?.controls_at === "function" ? mapper.controls_at(start) : [];
    const at_end = typeof mapper?.controls_at === "function" ? mapper.controls_at(Math.max(start + length - 1, start)) : [];
    return [intersecting, at_start, at_end];
  }
  /**
   * Would this edit dissolve `info`'s wrapper rather than empty it?
   *
   * G2 protects a control's EXISTENCE, not its text: emptying a delete-locked
   * control is allowed and leaves the wrapper with an empty pair (A3.3). Only
   * a deletion that also consumes text outside the control would have to hoist
   * the wrapper away, so the test is "covers all of the content AND reaches
   * past it".
   */
  _deletes_entire_control(mapper, info, start, length, final_new) {
    if (final_new.trim() !== "") return false;
    const ranges = mapper?.control_ranges ?? [];
    const rng = ranges.find((r) => r[2] === info);
    if (!rng) return false;
    const [c_start, c_end] = rng;
    const covers_all = start <= c_start && start + length >= c_end;
    const reaches_outside = start < c_start || start + length > c_end;
    return covers_all && reaches_outside;
  }
  /**
   * Run the CC-4 gate matrix over one resolved edit; first failure wins.
   *
   * Order is deliberate, most-fundamental first: document protection binds
   * regardless of where the edit lands, so it is checked before anything about
   * the control; then the two category errors that no override can reasonably
   * bypass (bound content, placeholder ghosts), because telling the caller
   * "this text is not what you think it is" is more useful than telling them a
   * lock stopped them; then the lock gates; then structure.
   *
   * Python twin: RedlineEngine._check_control_gates.
   */
  _check_control_gates(edit_number, edit, mapper, start, length, final_target = "", final_new = "", known_controls = null, from_set_field = false) {
    const overrides = this.gate_overrides;
    const infos = Array.from(
      mapper?._sdt_infos?.values() ?? []
    );
    let [intersecting, at_start, at_end] = this._control_gate_context(
      mapper,
      start,
      length
    );
    if (known_controls !== null) {
      intersecting = known_controls;
    }
    const is_comment_only = !!edit.comment && (edit.new_text || "") === (edit.target_text || "");
    let err2 = checkProtectionBlocksEdit(edit_number, this.protection, {
      controls: intersecting,
      isCommentOnly: is_comment_only,
      overrides
    });
    if (err2) return err2;
    if (!is_comment_only) {
      err2 = checkUntrackedWrite(edit_number, this.protection, overrides);
      if (err2) return err2;
    }
    err2 = checkPlaceholderTarget(edit_number, edit.target_text || "", infos);
    if (err2) return err2;
    if (intersecting.length === 0) return null;
    if (!from_set_field) {
      err2 = checkBoundControl(edit_number, intersecting);
      if (err2) return err2;
    }
    err2 = checkCheckboxEdit(
      edit_number,
      intersecting,
      edit.target_text || "",
      edit.new_text || ""
    );
    if (err2) return err2;
    err2 = checkContentLock(edit_number, intersecting, overrides);
    if (err2) return err2;
    err2 = checkGroupRegion(edit_number, intersecting, overrides);
    if (err2) return err2;
    for (const info of intersecting) {
      if (this._deletes_entire_control(mapper, info, start, length, final_new)) {
        err2 = checkDeleteLock(edit_number, [info], true, overrides);
        if (err2) return err2;
      }
    }
    if (final_target.includes("\n\n") && !final_new.includes("\n\n")) {
      const crossed2 = crossedControlWalls(intersecting, at_start, at_end);
      err2 = checkBlockMergeAcrossControl(edit_number, crossed2);
      if (err2) return err2;
    }
    const crossed = crossedControlWalls(intersecting, at_start, at_end);
    if (crossed.length > 0) {
      edit._warning = segmentationNote(crossed);
    }
    if (overrides.ignore_control_locks) {
      for (const info of intersecting) {
        if (info.contentLocked || info.cls === "group") {
          if (!this._overridden_controls.includes(info)) {
            this._overridden_controls.push(info);
          }
        }
      }
    }
    return null;
  }
  /**
   * The apply-path subset of the gate matrix; a reason string, or null.
   *
   * Only the document-property gates run here — content locks, group regions,
   * data binding and protection. Deliberately not the whole matrix: G8 and G11
   * depend on the target STRING, and G14/G15 on the edit's shape, none of
   * which a positionally-pinned edit has resolved in a form this layer can
   * trust. Those stay validate-only, exactly as the paragraph-merge refusal
   * does.
   */
  _apply_gate_refusal(mapper, start, length, fromSetField = false) {
    const overrides = this.gate_overrides;
    if (isProtectionActive(this.protection) && !overrides.ignore_document_protection && this.protection.edit === "readOnly") {
      return "document is read-only protected";
    }
    const controls = typeof mapper?.controls_intersecting === "function" ? mapper.controls_intersecting(start, length) : [];
    if (controls.length === 0) return null;
    const bound = controls.find((i2) => i2.bound);
    if (bound && !fromSetField) return `${describeControl(bound)} is data-bound`;
    if (overrides.ignore_control_locks) return null;
    const locked = controls.find((i2) => i2.contentLocked);
    if (locked) return `${describeControl(locked)} is content-locked`;
    return null;
  }
  _resolve_structural_table_edit(edit) {
    let matches = this.mapper.drop_virtual_only_matches(
      this.mapper.find_all_match_indices(edit.target_text)
    );
    let resolved_mapper = this.mapper;
    if (matches.length === 0) {
      if (!this.clean_mapper) {
        this.clean_mapper = new DocumentMapper(this.doc, true, false, this.resolve_numbering);
      }
      matches = this.clean_mapper.drop_virtual_only_matches(
        this.clean_mapper.find_all_match_indices(edit.target_text)
      );
      resolved_mapper = this.clean_mapper;
    }
    if (matches.length === 0) {
      const target_snippet = (edit.target_text || "").trim().substring(0, 40);
      return {
        sub_edits: [],
        err_msg: `- Failed to apply structural edit targeting: '${target_snippet}...'`
      };
    }
    const match_mode = edit.match_mode || "strict";
    const unique_matches = [];
    const seen_trs = /* @__PURE__ */ new Set();
    for (const match of matches) {
      const start_idx = match[0];
      const [anchor_run, anchor_para] = resolved_mapper.get_insertion_anchor(start_idx, false);
      let target_element = null;
      if (anchor_run) target_element = anchor_run._element;
      else if (anchor_para) target_element = anchor_para._element;
      let tr = target_element;
      while (tr && tr.tagName !== "w:tr") tr = tr.parentNode;
      if (tr && !seen_trs.has(tr)) {
        seen_trs.add(tr);
        unique_matches.push(match);
      }
    }
    if (unique_matches.length === 0) {
      const target_snippet = (edit.target_text || "").trim().substring(0, 40);
      return {
        sub_edits: [],
        err_msg: `- Failed to locate row target: '${target_snippet}...'`
      };
    }
    let matches_to_apply = unique_matches;
    if (match_mode === "strict" || match_mode === "first") {
      matches_to_apply = unique_matches.slice(0, 1);
    }
    const sub_edits = [];
    if (match_mode === "all" || matches_to_apply.length > 1) {
      for (const m of matches_to_apply) {
        const sub_edit = {
          ...edit,
          _resolved_start_idx: m[0],
          _active_mapper_ref: resolved_mapper,
          _parent_edit_ref: edit
        };
        sub_edits.push([sub_edit, null]);
      }
    } else {
      edit._resolved_start_idx = matches_to_apply[0][0];
      edit._active_mapper_ref = resolved_mapper;
      sub_edits.push([edit, null]);
    }
    return { sub_edits, err_msg: null };
  }
  _validate_set_field_edit(edit, edit_idx) {
    const errors = [];
    let hits;
    try {
      hits = this._resolve_set_field_targets(edit);
    } catch (e) {
      return [`- Edit ${edit_idx} Failed: ${e?.message ?? e}`];
    }
    let refusal = null;
    for (const entry of hits) {
      const info = this._sdt_info_for_ordinal(entry.ordinal);
      refusal = refuseClass(info ? info.cls : entry.cls_word, entry.ordinal);
      if (!refusal && info) refusal = refuseValue(info, entry.ordinal, edit.value);
      if (refusal) {
        return [`- Edit ${edit_idx} Failed: ${refusal}`];
      }
    }
    for (const entry of hits) {
      const span = this._cc_content_range(entry.ordinal);
      const info = this._sdt_info_for_ordinal(entry.ordinal);
      if (!span) {
        if (!info || info.cls !== "checkbox") continue;
        const wanted = parseCheckboxValue(edit.value);
        const cbCurrent = info.checked ? CHECKBOX_STATES[1] : CHECKBOX_STATES[0];
        const cbNew = wanted ? CHECKBOX_STATES[1] : CHECKBOX_STATES[0];
        const cbErr = this._check_control_gates(
          edit_idx,
          { type: "modify", target_text: cbCurrent, new_text: cbNew, comment: null },
          this.mapper,
          0,
          0,
          cbCurrent,
          cbNew,
          [info],
          true
        );
        if (cbErr) {
          errors.push(cbErr);
          break;
        }
        continue;
      }
      const [start, end] = span;
      const current = this.mapper.full_text.slice(start, end);
      const probe = {
        type: "modify",
        target_text: current,
        new_text: edit.value,
        comment: edit.comment ?? null
      };
      probe._parent_edit_ref = edit;
      const gate_err = this._check_control_gates(
        edit_idx,
        probe,
        this.mapper,
        start,
        end - start,
        current,
        edit.value,
        info ? [info] : null,
        true
      );
      if (gate_err) {
        errors.push(gate_err);
        break;
      }
    }
    return errors;
  }
  validate_edits(edits, index_offset = 0) {
    const errors = [];
    if (!this.mapper.full_text) this.mapper["_build_map"]();
    errors.push(...validate_edit_strings(edits, index_offset));
    for (let i2 = 0; i2 < edits.length; i2++) {
      const edit = edits[i2];
      if (typeof edit !== "object" || edit === null) {
        errors.push(
          `- Edit ${i2 + 1 + index_offset} Failed: Invalid change format. Expected a JSON object, but received a primitive ${typeof edit}. Do not pass raw strings.`
        );
        continue;
      }
      if (edit.type === "set_field") {
        errors.push(...this._validate_set_field_edit(edit, i2 + 1 + index_offset));
        continue;
      }
      if (edit._match_start_index !== void 0 && edit._match_start_index !== null || edit._resolved_start_idx !== void 0 && edit._resolved_start_idx !== null)
        continue;
      if (edit.target_text === void 0 || edit.target_text === null || !String(edit.target_text).trim()) {
        if (edit.type === "insert_row") {
          errors.push(
            `- Edit ${i2 + 1 + index_offset} Failed: insert_row requires target_text (text inside an existing row to anchor on) and cells (the new row's cell values).`
          );
        } else if (edit.type === "delete_row") {
          errors.push(
            `- Edit ${i2 + 1 + index_offset} Failed: delete_row requires target_text (text inside the row to delete).`
          );
        } else {
          errors.push(
            `- Edit ${i2 + 1 + index_offset} Failed: target_text is empty. Pure insertions are expressed as a replacement: put the text immediately around the insertion point in target_text and repeat it (plus the new text) in new_text.`
          );
        }
        continue;
      }
      if (edit.type === "modify" && (edit.new_text === void 0 || edit.new_text === null)) {
        if (edit.comment && String(edit.comment).trim()) {
          edit.new_text = edit.target_text;
        } else {
          errors.push(
            `- Edit ${i2 + 1 + index_offset} Failed: modify requires new_text (an empty string deletes the target; to attach a comment without changing the text, supply the comment and omit new_text).`
          );
          continue;
        }
      }
      const is_regex = edit.regex || false;
      const match_mode = edit.match_mode || "strict";
      if (is_regex) {
        try {
          compileRegexWithInlineFlags(edit.target_text);
        } catch (regex_err) {
          errors.push(
            `- Edit ${i2 + 1 + index_offset} Failed: target_text is not a valid regular expression (${regex_err?.message ?? regex_err}). Fix the pattern, or set "regex": false to match the text literally.`
          );
          continue;
        }
      }
      let matches = this.mapper.drop_virtual_only_matches(
        this.mapper.find_all_match_indices(edit.target_text, is_regex)
      );
      let activeText = this.mapper.full_text;
      let target_mapper = this.mapper;
      if (matches.length === 0) {
        if (!this.clean_mapper)
          this.clean_mapper = new DocumentMapper(this.doc, true, false, this.resolve_numbering);
        matches = this.clean_mapper.drop_virtual_only_matches(
          this.clean_mapper.find_all_match_indices(edit.target_text, is_regex)
        );
        if (matches.length > 0) {
          activeText = this.clean_mapper.full_text;
          target_mapper = this.clean_mapper;
        }
      }
      if (activeText === this.mapper.full_text && matches.length > 0) {
        const liveMatches = matches.filter(([start, length]) => {
          const realSpans = this.mapper.spans.filter(
            (s) => s.run !== null && s.end > start && s.start < start + length
          );
          if (realSpans.length === 0) return true;
          return realSpans.some((s) => !s.del_id);
        });
        matches = liveMatches;
      }
      let is_deleted_text = false;
      const deleted_authors = /* @__PURE__ */ new Set();
      if (matches.length === 0) {
        if (!this.original_mapper) {
          this.original_mapper = new DocumentMapper(this.doc, false, true, this.resolve_numbering);
        }
        const orig_matches = this.original_mapper.drop_virtual_only_matches(
          this.original_mapper.find_all_match_indices(
            edit.target_text,
            is_regex
          )
        );
        if (orig_matches.length > 0) {
          is_deleted_text = true;
          for (const [start, length] of orig_matches) {
            const spans = this.original_mapper.spans.filter(
              (s) => s.end > start && s.start < start + length
            );
            for (const s of spans) {
              if (s.run !== null) {
                let parent = s.run._element;
                while (parent) {
                  if (parent.nodeType === 1 && parent.tagName === "w:del") {
                    const auth = parent.getAttribute("w:author");
                    if (auth) {
                      deleted_authors.add(auth);
                    }
                    break;
                  }
                  parent = parent.parentNode;
                }
              }
            }
          }
        }
      }
      if (matches.length === 0) {
        if (is_deleted_text) {
          const author_phrase = deleted_authors.size > 0 ? `by ${Array.from(deleted_authors).sort().join(", ")}` : "by an existing revision";
          errors.push(
            `- Edit ${i2 + 1 + index_offset} Failed: Target text matches text inside a tracked deletion ${author_phrase}. Reject/accept that change first or target the active replacement text instead.`
          );
        } else {
          const hint = this._nearest_match_hint(edit.target_text, is_regex);
          errors.push(
            `- Edit ${i2 + 1 + index_offset} Failed: Target text not found in document:
  "${truncate_middle(edit.target_text, REPORT_ECHO_CAP)}"${hint}`
          );
        }
      } else if (matches.length > 1 && match_mode === "strict") {
        if (edit.target_text.includes("|")) {
          matches = matches.slice(0, 1);
        } else {
          const positions = matches.map(
            ([start, length]) => [start, start + length]
          );
          errors.push(
            format_ambiguity_error(
              i2 + 1 + index_offset,
              edit.target_text,
              activeText,
              positions
            )
          );
        }
      }
      if (matches.length === 1) {
        const [m_start, m_len] = matches[0];
        const matched = activeText.substring(m_start, m_start + m_len);
        const aligned_new = _RedlineEngine._restore_matched_list_prefix(
          target_mapper,
          m_start,
          matched,
          edit.target_text,
          edit.new_text || ""
        );
        const with_markers = _RedlineEngine._reinject_anchor_markers(
          target_mapper,
          m_start,
          m_len,
          edit.target_text,
          aligned_new
        );
        if (with_markers === null) {
          errors.push(
            `- Edit ${i2 + 1 + index_offset} Failed: target_text runs across a hyperlink or cross-reference whose visible text the replacement changes or removes. Keep that text unchanged and edit only around it, or copy the marker exactly as read_docx shows it ([text](url) for a hyperlink) into both target_text and new_text.`
          );
          continue;
        }
        const effective_new = with_markers;
        const [pfx, sfx] = trim_common_context(matched, effective_new);
        const t_end = matched.length - sfx;
        const final_target = matched.substring(pfx, t_end);
        const final_new = effective_new.substring(pfx, effective_new.length - sfx);
        const multi_part_doc = target_mapper.part_ranges.filter((r) => r[1] > r[0]).length > 1;
        const raw_span_parts = multi_part_doc ? Array.from(
          new Set(
            target_mapper.spans.filter(
              (s) => s.run !== null && s.end > m_start && s.start < m_start + m_len
            ).map((s) => s.part_index)
          )
        ).sort((a, b) => a - b) : [];
        if (raw_span_parts.length > 1) {
          const kinds = raw_span_parts.map((pi) => target_mapper.part_kind_of(pi) || "?").join(" \u2192 ");
          errors.push(
            `- Edit ${i2 + 1 + index_offset} Failed: target_text spans a structural document-part boundary (${kinds}). Headers, body, footers and footnotes are separate Word parts \u2014 an edit cannot cross between them. Anchor the edit on text within a single part (split it into one edit per part if both sides must change).`
          );
        } else if (raw_span_parts.length === 1) {
          const header_error = this._header_block_error(
            i2 + 1 + index_offset,
            target_mapper,
            raw_span_parts[0],
            final_target,
            final_new
          );
          if (header_error) errors.push(header_error);
        }
        const eff_start = m_start + pfx;
        const eff_end = m_start + m_len - sfx;
        const gate_error = this._check_control_gates(
          i2 + 1 + index_offset,
          edit,
          target_mapper,
          eff_start,
          Math.max(eff_end - eff_start, 0),
          final_target,
          final_new
        );
        if (gate_error) errors.push(gate_error);
        if (eff_end > eff_start) {
          const overlapping = target_mapper.spans.filter(
            (s) => s.end > eff_start && s.start < eff_end && (s.run !== null || s.text.trim() !== "")
          );
          if (overlapping.some((s) => s.is_image_marker)) {
            errors.push(
              `- Edit ${i2 + 1 + index_offset} Failed: the target overlaps a read-only image marker (![alt](docx-image:N)). Images cannot be edited or removed via text replacement \u2014 target the text around the image instead.`
            );
          }
        }
        if (edit.comment && (edit.new_text || "") === (edit.target_text || "")) {
          const kind_here = target_mapper.part_kind_at(m_start);
          if (kind_here !== null && kind_here !== "body") {
            errors.push(
              `- Edit ${i2 + 1 + index_offset} Failed: comments cannot be anchored inside a ${kind_here} part \u2014 Word only supports comments in the main document body. Comment on the related body text instead.`
            );
          }
        }
        if (_RedlineEngine._introduces_table_row_text(
          target_mapper,
          m_start,
          m_len,
          final_target,
          final_new
        )) {
          errors.push(
            `- Edit ${i2 + 1 + index_offset} Failed: new_text introduces a pipe-delimited row line inside a table. Text replacement cannot create table rows \u2014 use the structured 'insert_row' operation instead (e.g. {"type": "insert_row", "target_text": "<anchor row text>", "cells": ["...", "..."]}).`
          );
        }
        if (final_target.includes("\n\n")) {
          const balanced = matched.split("\n\n").length === effective_new.split("\n\n").length;
          if (!balanced) {
            if (final_new.includes("\n\n")) {
              const parts = matched.split("\n\n");
              if (parts.length >= 2 && parts[0].trim() !== "" && parts[parts.length - 1].trim() !== "") {
                errors.push(
                  `- Edit ${i2 + 1 + index_offset} Failed: target_text spans a paragraph boundary with body text on both sides. The paragraph break is a structural element, not literal text, so it cannot be replaced as a single span without corrupting the document. Split this into one edit per paragraph.`
                );
              }
            } else {
              const parts = final_target.split("\n\n");
              if (parts.length >= 2 && parts[0].trim() !== "" && parts[parts.length - 1].trim() !== "") {
                errors.push(
                  `- Edit ${i2 + 1 + index_offset} Failed: target_text spans a paragraph boundary with body text on both sides. The paragraph break is a structural element, not literal text, so it cannot be replaced as a single span without corrupting the document. Split this into one edit per paragraph.`
                );
              }
            }
          }
        }
      }
      for (const [start, length] of matches) {
        const spans = target_mapper.spans.filter(
          (s) => s.end > start && s.start < start + length
        );
        const insAuthorsToIds = /* @__PURE__ */ new Map();
        const commentAuthorsToIds = /* @__PURE__ */ new Map();
        let hasNonForeignRealText = false;
        for (const s of spans) {
          if (s.run === null) continue;
          let isForeignIns = false;
          if (s.ins_id) {
            const insNodes = findAllDescendants(
              this.doc.element,
              "w:ins"
            ).filter((n) => n.getAttribute("w:id") === s.ins_id);
            if (insNodes.length > 0) {
              const auth = insNodes[0].getAttribute("w:author");
              if (auth && auth !== this.author) {
                if (!insAuthorsToIds.has(auth)) {
                  insAuthorsToIds.set(auth, /* @__PURE__ */ new Set());
                }
                insAuthorsToIds.get(auth).add(s.ins_id);
                isForeignIns = true;
              }
            }
          }
          if (!isForeignIns) hasNonForeignRealText = true;
        }
        for (const s of spans) {
          if (s.comment_ids) {
            for (const cid of s.comment_ids) {
              const c_data = this.mapper.comments_map[cid];
              if (c_data && c_data.author && c_data.author !== this.author) {
                if (!commentAuthorsToIds.has(c_data.author)) {
                  commentAuthorsToIds.set(c_data.author, /* @__PURE__ */ new Set());
                }
                commentAuthorsToIds.get(c_data.author).add(`Com:${cid}`);
              }
            }
          }
        }
        if (insAuthorsToIds.size > 0) {
          const fullyWithinForeignIns = !hasNonForeignRealText;
          if (!((match_mode === "strict" || match_mode === "first") && fullyWithinForeignIns)) {
            const sortedAuthors = Array.from(insAuthorsToIds.keys()).sort();
            const namedAuthor = sortedAuthors[0];
            const authorIds = Array.from(insAuthorsToIds.get(namedAuthor));
            const sortedIds = authorIds.sort((a, b) => {
              const numA = /^\d+$/.test(a) ? parseInt(a, 10) : 0;
              const numB = /^\d+$/.test(b) ? parseInt(b, 10) : 0;
              if (numA !== numB) return numA - numB;
              return a.localeCompare(b);
            });
            const firstTargetId = sortedIds.length > 0 ? `Chg:${sortedIds[0]}` : null;
            const idHints = sortedIds.slice(0, 2).map((cid) => `Chg:${cid}`).join(", ");
            let hintSuffix = idHints ? ` (e.g. ${idHints})` : "";
            if (sortedAuthors.length > 1) {
              hintSuffix += ` (+${sortedAuthors.length - 1} more)`;
            }
            const acceptJson = firstTargetId ? `{"type": "accept", "target_id": "${firstTargetId}"}` : "";
            const advice = match_mode === "all" && fullyWithinForeignIns ? 'or use match_mode="strict" or "first", or scope your edit outside of it.' : "or scope your edit outside of it.";
            const head = `- Edit ${i2 + 1 + index_offset} Failed: Modification targets an active insertion from another author (`;
            const tail = `${hintSuffix}). Accept first with ${acceptJson} ${advice}`;
            const authorBudget = GUARD_MESSAGE_CAP - head.length - tail.length;
            const msg = head + clamp_text(namedAuthor, authorBudget) + tail;
            errors.push(clamp_text(msg, GUARD_MESSAGE_CAP));
            continue;
          }
        }
        if (commentAuthorsToIds.size > 0 && match_mode === "all") {
          const authorHints = [];
          const sortedCommentAuthors = Array.from(
            commentAuthorsToIds.keys()
          ).sort();
          for (const auth of sortedCommentAuthors) {
            const cids = Array.from(commentAuthorsToIds.get(auth));
            const sortedCids = cids.sort((a, b) => {
              const numAStr = a.split(":").pop() || "";
              const numBStr = b.split(":").pop() || "";
              const numA = /^\d+$/.test(numAStr) ? parseInt(numAStr, 10) : 0;
              const numB = /^\d+$/.test(numBStr) ? parseInt(numBStr, 10) : 0;
              if (numA !== numB) return numA - numB;
              return a.localeCompare(b);
            });
            const idHints = sortedCids.join(", ");
            authorHints.push(idHints ? `${auth} (e.g. ${idHints})` : auth);
          }
          errors.push(
            `- Edit ${i2 + 1 + index_offset} Failed: match_mode="all" would sweep through a comment range from another author (${authorHints.join(", ")}). Target the commented text deliberately with match_mode "strict" or "first", or scope your edit outside of it.`
          );
        }
      }
      if ((edit.type === "insert_row" || edit.type === "delete_row") && matches.length > 0) {
        const [start, length] = matches[0];
        const n_cols = _RedlineEngine._column_count_at(
          target_mapper,
          start,
          length
        );
        if (n_cols === null) {
          errors.push(
            `- Edit ${i2 + 1 + index_offset} Failed: ${edit.type} target text was found, but it is not inside a table row. Anchor the operation on text that appears within the table.`
          );
        } else if (edit.type === "insert_row" && Array.isArray(edit.cells) && edit.cells.length > n_cols) {
          errors.push(
            `- Edit ${i2 + 1 + index_offset} Failed: insert_row provides ${edit.cells.length} cells but the target table has ${n_cols} column(s). The extra cell(s) would be dropped. Provide at most ${n_cols} cells \u2014 rows given fewer cells are padded with empty ones.`
          );
        }
      }
    }
    return errors;
  }
  /**
   * Number of columns (w:tc elements) in the table row containing the text at
   * [start, start+length) in `mapper`, or null if that text is not inside a
   * table row.
   */
  /**
   * True when a replacement anchored in a table would ADD line-separated
   * pipe-delimited content — the text shape of a table row. Writing that
   * into a cell renders a fake row inside one cell while the real grid
   * stays unchanged (QA 2026-07-18 C2); such edits must use insert_row.
   */
  static _introduces_table_row_text(mapper, start, length, final_target, final_new) {
    if (!final_new.includes("\n") || !final_new.includes(" | ")) return false;
    const new_pipe_lines = final_new.split("\n").filter((line) => line.includes(" | ")).length;
    const old_pipe_lines = final_target.split("\n").filter((line) => line.includes(" | ")).length;
    if (new_pipe_lines <= old_pipe_lines) return false;
    return _RedlineEngine._column_count_at(mapper, start, Math.max(length, 1)) !== null;
  }
  static _column_count_at(mapper, start, length) {
    for (const s of mapper.spans) {
      if (s.end <= start || s.start >= start + length) {
        continue;
      }
      let curr = null;
      if (s.run !== null) {
        curr = s.run._element;
      } else if (s.paragraph !== null) {
        curr = s.paragraph._element;
      }
      while (curr) {
        if (curr.nodeType === 1 && curr.tagName === "w:tr") {
          return findAllDescendants(curr, "w:tc").filter(
            (tc) => tc.parentNode === curr
          ).length;
        }
        curr = curr.parentNode;
      }
    }
    return null;
  }
  /**
   * `indices` maps each action's position in this array to its position in the
   * caller's `changes` array, so every "- Action N" names the item the caller
   * actually submitted. Omitted (direct callers): the array's own positions.
   */
  validate_review_actions(actions, indices, shape_only = false) {
    const errors = [];
    const gidx = (pos) => indices ? indices[pos] : pos;
    const seen_resolutions = /* @__PURE__ */ new Map();
    const seen_replies = /* @__PURE__ */ new Set();
    for (let i2 = 0; i2 < actions.length; i2++) {
      const action = actions[i2];
      const type = action.type;
      const target_id = action.target_id ?? "";
      if (type === "reply") {
        if (!String(action.text ?? "").trim()) {
          errors.push(
            `- Action ${gidx(i2) + 1} Failed: reply text for ${target_id} is empty or whitespace-only. Word would show a blank comment bubble \u2014 provide the reply content in 'text'.`
          );
          continue;
        }
        const reply_key = target_id + "\0" + String(action.text).trim();
        if (seen_replies.has(reply_key)) {
          errors.push(
            `- Action ${gidx(i2) + 1} Failed: duplicate reply \u2014 this batch already replies to ${target_id} with the same text. Remove the duplicate action.`
          );
        }
        seen_replies.add(reply_key);
      } else if (type === "accept" || type === "reject") {
        const { part: action_part } = this._action_part_filter(action);
        const resolution_key = `${action_part ?? ""}\0${target_id}`;
        const prior = seen_resolutions.get(resolution_key);
        if (prior !== void 0) {
          const [first_idx, first_type] = prior;
          if (first_type === type) {
            errors.push(
              `- Action ${gidx(i2) + 1} Failed: duplicate action \u2014 Action ${gidx(first_idx) + 1} in this batch already applies '${type}' to ${target_id}. A change can only be resolved once; remove the duplicate action.`
            );
          } else {
            errors.push(
              `- Action ${gidx(i2) + 1} Failed: conflicting actions \u2014 Action ${gidx(first_idx) + 1} in this batch applies '${first_type}' to ${target_id}, but this action applies '${type}'. Decide the outcome and keep exactly one of them.`
            );
          }
        } else {
          seen_resolutions.set(resolution_key, [i2, type]);
        }
      }
    }
    if (errors.length > 0) return errors;
    if (shape_only) return errors;
    for (let i2 = 0; i2 < actions.length; i2++) {
      const action = actions[i2];
      const type = action.type;
      if (type === "reply") {
        const cid = action.target_id.replace("Com:", "");
        let found = false;
        const part = this.doc.pkg.parts.find(
          (p) => p.contentType === "application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml"
        );
        if (part) {
          const comments = findAllDescendants(part._element, "w:comment");
          found = comments.some((c) => c.getAttribute("w:id") === cid);
        }
        if (!found) {
          errors.push(
            this._action_not_found_error(action.target_id, "reply", `- Action ${gidx(i2) + 1} Failed:`)
          );
        }
      } else if (type === "accept" || type === "reject") {
        const target_id = action.target_id.replace("Chg:", "");
        const { part, error: part_error } = this._action_part_filter(action);
        if (part_error) {
          errors.push(
            `- Action ${gidx(i2) + 1} Failed: ${type} on ${action.target_id} \u2014 ${part_error}`
          );
          continue;
        }
        let found = false;
        for (const tag of ["w:ins", "w:del", "w:pPrChange"]) {
          if (this._revisionsByTagIn(tag, part).some((n) => n.id === target_id)) {
            found = true;
            break;
          }
        }
        if (!found) {
          errors.push(
            part !== null ? this._not_found_in_part_error(
              action.target_id,
              type,
              part,
              `- Action ${gidx(i2) + 1} Failed:`
            ) : this._action_not_found_error(
              action.target_id,
              type,
              `- Action ${gidx(i2) + 1} Failed:`
            )
          );
        }
      }
    }
    return errors;
  }
  /**
   * Collects author names from all pending revisions and comments.
   *
   * The `w:author` attribute is the signal: every tracked-change and comment
   * marker carries it (w:ins, w:del, w:moveTo, w:pPrChange, w:tblPrChange,
   * w:cellIns, w:cellDel, w:comment, ...).
   *
   * Word's persona registry (people.xml) is skipped: its entries survive accepting
   * every revision, so its w:author attributes are metadata rather than pending revisions.
   */
  get_pending_revision_authors() {
    const authors = /* @__PURE__ */ new Set();
    const collect = (root) => {
      if (!root) return;
      try {
        if (typeof root.getAttribute === "function") {
          const rootAuth = root.getAttribute("w:author");
          if (rootAuth) {
            authors.add(rootAuth);
          }
        }
        const descendants2 = findAllDescendants(root, "*");
        for (const el of descendants2) {
          const auth = el.getAttribute("w:author");
          if (auth) {
            authors.add(auth);
          }
        }
      } catch {
      }
    };
    try {
      if (this.doc?.element) {
        collect(this.doc.element);
      }
    } catch {
    }
    try {
      if (this.doc?.pkg) {
        const commentsData = extract_comments_data(this.doc.pkg);
        for (const cInfo of Object.values(commentsData)) {
          const cAuthor = cInfo?.author;
          if (cAuthor && cAuthor !== "Unknown") {
            authors.add(cAuthor);
          }
        }
      }
    } catch {
    }
    try {
      const parts = this.doc?.pkg?.parts || [];
      for (const part of parts) {
        if (part === this.doc?.part || !String(part.contentType || "").endsWith("+xml")) {
          continue;
        }
        const partname = String(part.partname || "").toLowerCase();
        const contentType = String(part.contentType || "");
        if (contentType === "application/vnd.ms-word.people+xml" || partname.includes("people")) {
          continue;
        }
        try {
          let root = part._element;
          if (!root && part.blob) {
            root = parseXml(part.blob);
          }
          if (root) {
            collect(root);
          }
        } catch {
        }
      }
    } catch {
    }
    return authors;
  }
  /**
   * `original_indices` maps each element of `changes` to its position in the
   * caller's ORIGINAL array, for callers that already dropped items (the MCP
   * schema-salvage path): every "- Edit N" / "- Action N" and every `failed`
   * index then names what the caller submitted. Signature parity with
   * python/src/adeu/redline/engine.py process_batch (:2551-2556).
   */
  process_batch(changes, original_indices, partial = false) {
    this._in_process_batch = true;
    try {
      const res = this._process_batch_inner(changes, original_indices, partial);
      if (this.markup_mode === "manual") {
        this._convert_revisions_to_manual_markup();
        for (const rep of res?.edits || []) delete rep.change_ids;
        if (res) res.document_state = this._get_document_state_summary();
      }
      return res;
    } finally {
      this._in_process_batch = false;
    }
  }
  _process_batch_inner(changes, original_indices, partial = false) {
    if (Array.isArray(changes)) {
      changes = changes.map((item) => {
        if (typeof item === "string") {
          try {
            const parsed = JSON.parse(item);
            if (parsed !== null && typeof parsed === "object") {
              return parsed;
            }
            return item;
          } catch {
            return item;
          }
        }
        return item;
      });
    }
    return this._process_batch_internal(changes, original_indices, partial);
  }
  /**
   * Everything a batch can change, cheaply. Compared before the batch and
   * after a rollback to VERIFY the rollback rather than assume it (see
   * rollback_verified).
   *
   * Every way a batch mutates a document lands here: an applied edit mints
   * new w:ins/w:del ids, accept/reject retires them, reply (and an edit's
   * `comment`) adds a comment id. Count AND ids, because a document may reuse
   * one w:id across several elements.
   *
   * Read from the TREE, never from the mapper: the mapper is rebuilt by the
   * rollback but not by every operation that precedes a batch (accept_all
   * leaves it stale by design), so a mapper-derived value would compare a
   * stale "before" against a fresh "after" and report a clean rollback as a
   * leak.
   */
  _batch_fingerprint() {
    let revisions = 0;
    const ids = /* @__PURE__ */ new Set();
    for (const tag of ALL_REVISION_TAGS) {
      for (const n of this._revisionsByTag(tag)) {
        revisions++;
        if (n.id) ids.add(n.id);
      }
    }
    return [
      revisions,
      [...ids].sort().join(","),
      this._existing_comment_ids().join(",")
    ].join("|");
  }
  /** Undo everything this batch did and put the engine's projections back. */
  _restore_batch_snapshot(snapshot, originalCurrentId) {
    if (!snapshot) return;
    restoreSnapshot(this.doc, snapshot);
    this.current_id = originalCurrentId;
    this.mapper = new DocumentMapper(this.doc, false, false, this.resolve_numbering);
    this._cc_anchor_pairs = null;
    this._field_entries_cache = null;
    this.comments_manager = new CommentsManager(this.doc);
    this.clean_mapper = null;
    this._revisionIndex = null;
  }
  /**
   * Did the rollback actually roll back? A rejected batch is a promise that
   * the document is untouched; this is the check that the promise held, and
   * the ONLY thing a caching caller can safely key document reuse off.
   */
  _verify_rollback(pre_batch_fingerprint) {
    if (pre_batch_fingerprint === null) return;
    try {
      this.rollback_verified = this._batch_fingerprint() === pre_batch_fingerprint;
    } catch {
      this.rollback_verified = false;
    }
  }
  _process_batch_internal(changes, original_indices, partial = false) {
    this.rollback_verified = true;
    const pending_authors = this.get_pending_revision_authors();
    const author_impersonation_warning = this.author && pending_authors.has(this.author) ? `[!] Warning: acting author '${this.author}' matches an author with pending revisions in this document.` : null;
    for (const c of changes) {
      if (c && typeof c === "object" && c.type === "modify" && c.target_text && c.new_text) {
        const [strippedTarget, strippedNew] = stripMatchingHeadingHashes(
          c.target_text,
          c.new_text
        );
        c.target_text = strippedTarget;
        c.new_text = strippedNew;
      }
    }
    this.skipped_details = [];
    this._overridden_controls = [];
    const failed_list = [];
    const idx_of = (i2) => original_indices ? original_indices[i2] : i2;
    const is_action = (c) => c !== null && typeof c === "object" && ["accept", "reject", "reply"].includes(c.type);
    const actions_with_idx = changes.map((c, i2) => ({ c, i: idx_of(i2) })).filter(({ c }) => is_action(c));
    const edits_with_idx = changes.map((c, i2) => ({ c, i: idx_of(i2) })).filter(({ c }) => !is_action(c));
    const actions = actions_with_idx.map(({ c }) => c);
    const action_indices = actions_with_idx.map(({ i: i2 }) => i2);
    const edits = edits_with_idx.map(({ c }) => c);
    let action_errors = [];
    for (let n = 0; n < actions.length; n++) {
      const err2 = checkProtectionBlocksReview(
        action_indices[n] + 1,
        actions[n]?.type ?? "",
        this.protection,
        this.gate_overrides
      );
      if (err2) action_errors.push(err2);
    }
    if (action_errors.length === 0) {
      action_errors = actions.length > 0 ? this.validate_review_actions(actions, action_indices, partial) : [];
    }
    if (actions.length > 0 && action_errors.length === 0) {
      action_errors = this.validate_action_pairing(actions, action_indices);
    }
    const validate_edits_now = edits.length > 0 && action_errors.length > 0;
    const edit_errors = [];
    if (validate_edits_now) {
      for (const { c, i: i2 } of edits_with_idx) {
        const single = this.validate_edits([c], i2);
        if (single.length > 0) {
          edit_errors.push(...single);
          failed_list.push([i2, single.join("\n")]);
        }
      }
    }
    const all_errors = [...action_errors, ...edit_errors];
    if (all_errors.length > 0) {
      failed_list.unshift(...extract_failed_indices(action_errors));
      throw new BatchValidationError(all_errors, failed_list);
    }
    let applied_actions = 0;
    let skipped_actions = 0;
    let already_resolved_actions = 0;
    const transactional = actions.length > 0 || edits.length > 0;
    const snapshot = transactional ? takeSnapshot(this.doc) : null;
    const pre_batch_fingerprint = actions.length > 0 ? this._batch_fingerprint() : null;
    const originalCurrentId = this.current_id;
    if (actions.length > 0) {
      try {
        const res = this.apply_review_actions(actions, action_indices);
        applied_actions = res[0];
        skipped_actions = res[1];
        already_resolved_actions = res[2];
        if (skipped_actions > 0) {
          failed_list.push(...extract_failed_indices(this.skipped_details));
          if (!partial) {
            throw new BatchValidationError(this.skipped_details, failed_list);
          }
        }
      } catch (err2) {
        if (!partial) {
          this._restore_batch_snapshot(snapshot, originalCurrentId);
          this._verify_rollback(pre_batch_fingerprint);
          throw err2;
        }
      }
      if (applied_actions > 0) {
        this.mapper["_build_map"]();
        if (this.clean_mapper) this.clean_mapper["_build_map"]();
      }
    }
    const [body_text] = split_structural_appendix(this.mapper.full_text);
    const pag_res = paginate(body_text, "");
    const page_offsets = pag_res.body_page_offsets;
    const edits_reports = [];
    let applied_edits = 0;
    let skipped_edits = 0;
    if (edits.length > 0) {
      const pinned_idx = (e) => {
        if (e._resolved_start_idx !== void 0 && e._resolved_start_idx !== null)
          return e._resolved_start_idx;
        if (e._match_start_index !== void 0 && e._match_start_index !== null)
          return e._match_start_index;
        return null;
      };
      const ordered_edits = edits_with_idx.map(({ c, i: orig_idx }, i2) => ({ edit: c, i: i2, orig_idx })).sort((a, b) => {
        const ka = pinned_idx(a.edit);
        const kb = pinned_idx(b.edit);
        if (ka === null && kb === null) return a.i - b.i;
        if (ka === null) return 1;
        if (kb === null) return -1;
        return kb - ka || a.i - b.i;
      });
      {
        try {
          const sequential_errors = [];
          let applied_so_far = 0;
          for (const { edit, orig_idx } of ordered_edits) {
            let single_errors;
            try {
              single_errors = this.validate_edits([edit], orig_idx);
            } catch (e) {
              if (!(e instanceof RegexTimeoutError)) throw e;
              single_errors = [`- Edit ${orig_idx + 1} Failed: ${e.message}`];
            }
            if (single_errors.length > 0) {
              const reason = single_errors.join("\n");
              failed_list.push([orig_idx, reason]);
              if (applied_so_far > 0 && !partial) {
                const hint = sequential_context_hint(applied_so_far);
                single_errors = single_errors.map((err2) => err2 + hint);
              }
              sequential_errors.push(...single_errors);
              if (edit && typeof edit === "object") {
                edit._error_msg = reason;
              }
            } else {
              this.apply_edits([edit], page_offsets);
              if (edit._applied_status && !edit._any_sub_failure) {
                applied_so_far++;
                this.mapper = new DocumentMapper(this.doc, false, false, this.resolve_numbering);
                this._cc_anchor_pairs = null;
                this._field_entries_cache = null;
                this.clean_mapper = null;
              } else {
                let msg = edit._error_msg || `- Edit ${orig_idx + 1} Failed: Failed to apply edit.`;
                if (edit && typeof edit === "object") {
                  edit._error_msg = msg;
                }
                failed_list.push([orig_idx, msg]);
                if (applied_so_far > 0 && !partial) {
                  msg += sequential_context_hint(applied_so_far);
                }
                sequential_errors.push(msg);
                if (!partial) break;
                if (edit._applied_status) {
                  this.mapper = new DocumentMapper(this.doc, false, false, this.resolve_numbering);
                  this._cc_anchor_pairs = null;
                  this._field_entries_cache = null;
                  this.clean_mapper = null;
                }
              }
            }
          }
          if (!partial && sequential_errors.length > 0) {
            throw new BatchValidationError(sequential_errors, failed_list);
          }
        } catch (err2) {
          this._restore_batch_snapshot(snapshot, originalCurrentId);
          this._verify_rollback(pre_batch_fingerprint);
          throw err2;
        }
        applied_edits = edits.filter(
          (e) => e._applied_status && !e._any_sub_failure
        ).length;
        skipped_edits = edits.length - applied_edits;
        for (const [pos, edit] of edits.entries()) {
          const success = edit._applied_status || false;
          const error_msg = edit._error_msg || null;
          let critic_markup = null;
          let clean_text = null;
          let warning = edit._warning || null;
          if (success) {
            const previews = this._build_edit_context_previews(edit);
            critic_markup = previews[0];
            clean_text = previews[1];
          } else {
            warning = warning || this._check_punctuation_warning(edit.target_text || "");
          }
          const raw_cids = Array.from(
            new Set(
              (edit._minted_change_ids || []).map((x2) => String(x2)).filter(Boolean)
            )
          );
          const change_ids = raw_cids.map(
            (x2) => x2.startsWith("Chg:") ? x2 : `Chg:${x2}`
          );
          const raw_com_ids = Array.from(
            new Set(
              (edit._minted_comment_ids || []).map((x2) => String(x2)).filter(Boolean)
            )
          );
          const comment_ids = raw_com_ids.map(
            (x2) => x2.startsWith("Com:") ? x2 : `Com:${x2}`
          );
          edits_reports.push({
            // Position in the caller's change list (same 0-based numbering as
            // `failed`): actions are filtered out of `edits`, so in a mixed
            // batch report order alone does not say which change a report
            // describes. Python twin: process_batch.
            index: edits_with_idx[pos].i,
            status: success ? "applied" : "failed",
            type: edit.type || "modify",
            target_text: truncate_middle(edit.target_text || "", REPORT_ECHO_CAP),
            new_text: truncate_middle(_RedlineEngine._report_new_text(edit), REPORT_ECHO_CAP),
            // Every per-edit report carries the edit's comment so any report
            // consumer can verify the annotation that was attached
            // (QA 2026-07-23 F7).
            comment: edit.comment ?? null,
            warning,
            error: error_msg,
            critic_markup,
            clean_text,
            pages: edit._pages || [],
            heading_path: edit._heading_path || "",
            field: edit._field || "",
            // "header (word/header1.xml)" when the edit landed outside the
            // main story, "" in the body: a header edit repeats on every page.
            part: edit._part || "",
            occurrences_modified: edit._occurrences_modified || 0,
            match_mode: edit.match_mode || "strict",
            ...change_ids.length > 0 ? { change_ids } : {},
            ...comment_ids.length > 0 ? { comment_ids } : {}
          });
        }
      }
    }
    if (applied_edits > 0) {
      try {
        this._warn_stranded_comment_anchors(originalCurrentId);
      } catch {
      }
    }
    return {
      // Uniform outcome keys (B9): a caller reads `status` and `failed`
      // without knowing which bucket a failure came from. Only salvage mode
      // can report "partial" — strict mode throws instead (B5);
      // engine.py:2864-2869.
      status: partial && failed_list.length > 0 ? "partial" : "ok",
      author_impersonation_warning,
      // spec-gates §5: an override that was actually exercised is disclosed in
      // the report header. Silence here would let a batch bypass a safety rail
      // with no trace for the human reviewing it.
      overrides_note: overridesNote(this.gate_overrides, this._overridden_controls),
      failed: failed_list.map(([index, reason]) => ({
        index,
        reason,
        error: reason
      })),
      actions_applied: applied_actions,
      actions_skipped: skipped_actions,
      // Actions whose target was already resolved by an earlier action of
      // this batch (via its replacement pair): consistent no-ops, never
      // counted as applied — every reported "applied" action causes an
      // observable state transition (ADEU-QA-004).
      actions_already_resolved: already_resolved_actions,
      edits_applied: applied_edits,
      edits_skipped: skipped_edits,
      // edits_applied counts change OBJECTS; this is the total number of
      // document occurrences they modified (match_mode="all" fan-out), so
      // automation never has to guess which of the two a count means
      // (QA 2026-07-19 F-21).
      occurrences_modified: edits_reports.reduce(
        (sum, r) => sum + (r.occurrences_modified || 0),
        0
      ),
      skipped_details: this.skipped_details,
      edits: edits_reports,
      ...this._last_action_reports?.length ? { actions: this._last_action_reports } : {},
      document_state: this._get_document_state_summary(),
      engine: "node",
      version: CORE_VERSION
    };
  }
  _get_document_state_summary() {
    const unique_ids = /* @__PURE__ */ new Set();
    for (const tag of [...REVISION_NODE_TAGS, ...PPC_TAGS]) {
      for (const entry of this._revisionsByTagIn(tag, null)) {
        if (entry.id) unique_ids.add(entry.id);
      }
    }
    return {
      tracked_changes: unique_ids.size,
      comments: this._existing_comment_ids().length
    };
  }
  /**
   * Non-fatal guardrail, mirror image of the Python engine's $N guard
   * (QA round 3, finding 2.3): JavaScript's String.replace does not expand
   * Python-style \N or \g<N> backreferences, so a new_text containing "\1"
   * is written into the document as the literal text "\1" — silently. When
   * such a token survives substitution verbatim AND the pattern actually
   * has that capture group (a backreference was plausibly intended), stash
   * a warning for the edit report. Never a hard reject.
   */
  static _flag_surviving_python_backreference(edit, substituted_text) {
    const m = /\\(\d+)|\\g<(\d+)>/.exec(edit.new_text || "");
    if (!m || !substituted_text.includes(m[0])) return;
    let group_count = 0;
    try {
      const { pattern: cleanSrc, flags: cleanFlags } = extractInlineRegexFlags(
        edit.target_text,
        ""
      );
      const probe = new RegExp(`(?:${cleanSrc})|`, cleanFlags).exec("");
      group_count = probe ? probe.length - 1 : 0;
    } catch {
      return;
    }
    const group_num = parseInt(m[1] ?? m[2], 10);
    if (!(group_num > 0 && group_num <= group_count)) return;
    edit._warning = `new_text contains '${m[0]}', which JavaScript's replace does not expand \u2014 the literal text '${m[0]}' was written into the document. For a capture-group backreference use $${group_num} (\\N and \\g<N> are Python syntax). If you meant literal text, ignore this warning.`;
  }
  /**
   * Which revision ids a resolved modify sub-edit will mint: [needs_del,
   * needs_ins]. Mirrors the op-resolution fallback in
   * _apply_single_edit_indexed so ids can be RESERVED in ascending document
   * order before the descending apply sweep (QA 2026-07-23 F20).
   */
  static _ids_needed(edit) {
    let op = edit._internal_op;
    if (op === void 0 || op === null) {
      if (!edit.target_text && edit.new_text) op = "INSERTION";
      else if (edit.target_text && !edit.new_text) op = "DELETION";
      else op = "MODIFICATION";
    }
    if (op === "STYLE_ONLY") return [false, false];
    if (op === "STYLE_AND_TEXT") {
      if (edit.target_text && edit.new_text) op = "MODIFICATION";
      else if (!edit.target_text && edit.new_text) op = "INSERTION";
      else if (edit.target_text && !edit.new_text) op = "DELETION";
      else op = "COMMENT_ONLY";
    }
    return [
      op === "DELETION" || op === "MODIFICATION",
      op === "INSERTION" || op === "MODIFICATION"
    ];
  }
  apply_edits(edits, page_offsets = []) {
    let applied = 0;
    let skipped = 0;
    if (!page_offsets || page_offsets.length === 0) {
      const [body_text] = split_structural_appendix(this.mapper.full_text);
      page_offsets = paginate(body_text, "").body_page_offsets;
    }
    const resolved_edits = [];
    for (const edit of edits) {
      if (typeof edit !== "object" || edit === null) {
        skipped++;
        continue;
      }
      edit._applied_status = false;
      edit._error_msg = null;
      edit._any_sub_failure = false;
      edit._minted_change_ids = [];
      edit._minted_comment_ids = [];
      edit._reserved_del_id = null;
      edit._reserved_ins_id = null;
      edit._reserved_row_id = null;
    }
    for (const edit of edits) {
      if (typeof edit !== "object" || edit === null) continue;
      if (edit.type === "set_field") {
        this._resolve_set_field(edit, resolved_edits);
        if (edit._error_msg) skipped += 1;
        continue;
      }
      if (edit._resolved_start_idx !== void 0 && edit._resolved_start_idx !== null || edit._match_start_index !== void 0 && edit._match_start_index !== null) {
        if (edit._resolved_start_idx === void 0 || edit._resolved_start_idx === null) {
          edit._resolved_start_idx = edit._match_start_index;
        }
        if (edit.type === "modify" && !edit._internal_op && edit.target_text && edit.new_text) {
          [edit.target_text, edit.new_text] = trimSharedTrailingParagraphMark(
            edit.target_text,
            edit.new_text
          );
        }
        if (!edit._active_mapper_ref) {
          if (!this.clean_mapper) {
            this.clean_mapper = new DocumentMapper(this.doc, true, false, this.resolve_numbering);
          }
          edit._active_mapper_ref = this.clean_mapper;
        }
        if (edit.type === "modify" && !edit.target_text && edit.new_text && !edit._insert_host_el) {
          const host = this._empty_control_fill_host(
            edit._active_mapper_ref,
            edit._resolved_start_idx ?? 0
          );
          if (host) edit._insert_host_el = host;
        }
        resolved_edits.push([edit, edit.new_text || null]);
      } else if (edit.type === "insert_row" || edit.type === "delete_row") {
        const { sub_edits, err_msg } = this._resolve_structural_table_edit(edit);
        if (err_msg) {
          skipped++;
          edit._applied_status = false;
          this.skipped_details.push(err_msg);
          edit._error_msg = err_msg;
        } else {
          resolved_edits.push(...sub_edits);
        }
      } else {
        let resolved;
        try {
          resolved = this._pre_resolve_heuristic_edit(edit);
        } catch (e) {
          if (!(e instanceof RegexTimeoutError)) throw e;
          skipped++;
          edit._applied_status = false;
          const msg = `- Failed to apply edit targeting: '${(edit.target_text || "").substring(0, 40)}...' (${e.message})`;
          this.skipped_details.push(msg);
          edit._error_msg = msg;
          continue;
        }
        if (resolved) {
          if (Array.isArray(resolved)) {
            for (const r of resolved) {
              r._resolved_start_idx = r._match_start_index;
              r._parent_edit_ref = edit;
              if (edit._resolved_start_idx === void 0 || edit._resolved_start_idx === null) {
                edit._resolved_start_idx = r._resolved_start_idx;
              }
              if (!edit._resolved_proxy_edit) {
                edit._resolved_proxy_edit = r;
              }
              resolved_edits.push([r, r.new_text]);
            }
          } else {
            resolved._resolved_start_idx = resolved._match_start_index;
            resolved._parent_edit_ref = edit;
            edit._resolved_start_idx = resolved._resolved_start_idx;
            edit._resolved_proxy_edit = resolved;
            resolved_edits.push([resolved, resolved.new_text]);
          }
        } else {
          skipped++;
          edit._applied_status = false;
          const display_text = edit.target_text || "insertion";
          const target_snippet = display_text.trim().substring(0, 40);
          const msg = `- Failed to apply edit targeting: '${target_snippet}...'`;
          this.skipped_details.push(msg);
          edit._error_msg = msg;
        }
      }
    }
    resolved_edits.sort(
      (a, b) => (b[0]._resolved_start_idx || 0) - (a[0]._resolved_start_idx || 0)
    );
    {
      const ascending = [...resolved_edits].sort(
        (a, b) => (a[0]._resolved_start_idx || 0) - (b[0]._resolved_start_idx || 0)
      );
      for (const [res_edit] of ascending) {
        const owner = res_edit._parent_edit_ref || res_edit;
        if (!Array.isArray(owner._minted_change_ids)) {
          owner._minted_change_ids = [];
        }
        if (res_edit.type === "insert_row" || res_edit.type === "delete_row") {
          if (res_edit._reserved_row_id == null) {
            res_edit._reserved_row_id = this._getNextId();
            owner._minted_change_ids.push(res_edit._reserved_row_id);
          }
          continue;
        }
        if (res_edit.type !== "modify") continue;
        const [needs_del, needs_ins] = _RedlineEngine._ids_needed(res_edit);
        if (needs_del && res_edit._reserved_del_id == null) {
          res_edit._reserved_del_id = this._getNextId();
          owner._minted_change_ids.push(res_edit._reserved_del_id);
        }
        if (needs_ins && res_edit._reserved_ins_id == null) {
          res_edit._reserved_ins_id = this._getNextId();
          owner._minted_change_ids.push(res_edit._reserved_ins_id);
        }
      }
    }
    for (const [res_edit] of resolved_edits) {
      this._capture_preview_context(res_edit);
      if (res_edit._parent_edit_ref) {
        this._capture_parent_preview_context(res_edit._parent_edit_ref);
      }
    }
    const occupied_ranges = [];
    const counted_split_groups = /* @__PURE__ */ new Set();
    for (const [edit, orig_new] of resolved_edits) {
      const start = edit._resolved_start_idx || 0;
      const end = edit.type === "insert_row" ? start : start + (edit.target_text ? edit.target_text.length : 0);
      const overlaps = occupied_ranges.some(
        ([occ_start, occ_end]) => start < occ_end && end > occ_start
      );
      if (overlaps) {
        skipped++;
        const target_snippet = this._report_target(edit);
        const msg = `- Skipped overlapping edit targeting: '${target_snippet}...'`;
        this.skipped_details.push(msg);
        edit._applied_status = false;
        edit._error_msg = msg;
        edit._any_sub_failure = true;
        const parent = edit._parent_edit_ref;
        if (parent) {
          parent._applied_status = false;
          parent._error_msg = msg;
          parent._any_sub_failure = true;
        }
        continue;
      }
      let success = false;
      const id_before = this.current_id;
      const comment_next_before = this.comments_manager.nextId;
      if (edit.type === "modify") {
        success = this._apply_single_edit_indexed(edit, orig_new, false);
      } else if (edit.type === "insert_row" || edit.type === "delete_row") {
        success = this._apply_table_edit(edit, false);
      }
      if (success && edit._unwrap_sdt_after) {
        unwrapSdt(edit._unwrap_sdt_after);
      }
      if (success) {
        const owner = edit._parent_edit_ref || edit;
        if (!Array.isArray(owner._minted_change_ids)) {
          owner._minted_change_ids = [];
        }
        for (let n = id_before + 1; n <= this.current_id; n++) {
          owner._minted_change_ids.push(String(n));
        }
        edit._written_revision_ids = [];
        for (let n = id_before + 1; n <= this.current_id; n++) edit._written_revision_ids.push(String(n));
        if (!Array.isArray(owner._minted_comment_ids)) {
          owner._minted_comment_ids = [];
        }
        for (let n = comment_next_before; n < this.comments_manager.nextId; n++) {
          owner._minted_comment_ids.push(String(n));
        }
      }
      if (success) {
        const group_id = edit._split_group_id;
        const first_in_group = group_id === void 0 || group_id === null || !counted_split_groups.has(group_id);
        if (first_in_group && group_id !== void 0 && group_id !== null) {
          counted_split_groups.add(group_id);
        }
        if (first_in_group) applied++;
        occupied_ranges.push([start, end]);
        edit._applied_status = true;
        const parent = edit._parent_edit_ref;
        if (parent) {
          parent._applied_status = true;
          if (first_in_group) {
            parent._occurrences_modified = (parent._occurrences_modified || 0) + 1;
          }
          const [path, page] = this._get_heading_path_and_page(
            start,
            this.mapper.full_text,
            page_offsets
          );
          const pages = parent._pages || [];
          if (!pages.includes(page)) pages.unshift(page);
          parent._pages = pages;
          parent._heading_path = path;
          parent._field = this._field_label_at(start);
          parent._part = (edit._active_mapper_ref || this.mapper).part_label_at(start);
        } else {
          if (first_in_group) {
            edit._occurrences_modified = (edit._occurrences_modified || 0) + 1;
          }
          const [path, page] = this._get_heading_path_and_page(
            start,
            this.mapper.full_text,
            page_offsets
          );
          const pages = edit._pages || [];
          if (!pages.includes(page)) pages.unshift(page);
          edit._pages = pages;
          edit._heading_path = path;
          edit._field = this._field_label_at(start);
          edit._part = (edit._active_mapper_ref || this.mapper).part_label_at(start);
        }
      } else {
        skipped++;
        const target_snippet = this._report_target(edit);
        const msg = `- Failed to apply edit targeting: '${target_snippet}...'`;
        this.skipped_details.push(msg);
        edit._applied_status = false;
        edit._error_msg = msg;
        edit._any_sub_failure = true;
        const parent = edit._parent_edit_ref;
        if (parent) {
          parent._any_sub_failure = true;
          if (!parent._applied_status) {
            parent._applied_status = false;
            parent._error_msg = msg;
          }
        }
      }
    }
    this._attach_group_comments(resolved_edits);
    let applied_logical = 0;
    let skipped_logical = 0;
    for (const input_edit of edits) {
      if (typeof input_edit !== "object" || input_edit === null) {
        skipped_logical++;
        continue;
      }
      if (input_edit._applied_status && !input_edit._any_sub_failure) {
        applied_logical++;
      } else {
        skipped_logical++;
      }
    }
    if (applied_logical > 0) {
      this._sync_fallbacks();
    }
    if (this.markup_mode === "manual" && !this._in_process_batch) {
      this._convert_revisions_to_manual_markup();
    }
    return [applied_logical, skipped_logical];
  }
  _convert_revisions_to_manual_markup() {
    const roots = this._revision_roots();
    const prTags = [
      "w:rPrChange",
      "w:pPrChange",
      "w:tblPrChange",
      "w:trPrChange",
      "w:tcPrChange",
      "w:sectPrChange"
    ];
    for (const root of roots) {
      for (const prTag of prTags) {
        for (const el of findAllDescendants(root, prTag)) {
          if (el.parentNode) el.parentNode.removeChild(el);
        }
      }
      for (const delEl of findAllDescendants(root, "w:del")) {
        const parent = delEl.parentNode;
        if (!parent) continue;
        if (parent.tagName === "w:rPr") {
          parent.removeChild(delEl);
          const gp = parent.parentNode;
          const hasChildren = Array.from(parent.childNodes).some(
            (n) => n.nodeType === 1
          );
          if (gp && !hasChildren && (!parent.attributes || parent.attributes.length === 0)) {
            gp.removeChild(parent);
          }
          continue;
        }
        if (parent.tagName === "w:trPr") {
          const tr = parent.parentNode;
          parent.removeChild(delEl);
          if (tr) {
            for (const r of findAllDescendants(tr, "w:r")) {
              this._apply_run_props(r, { strike: true });
            }
          }
          continue;
        }
        const nxt = getNextElement(delEl);
        let needSepSpace = false;
        if (nxt && nxt.tagName === "w:ins") {
          const delTxt = findAllDescendants(delEl, "w:delText").map((dt) => dt.textContent || "").join("");
          const insTxt = findAllDescendants(nxt, "w:t").map((t) => t.textContent || "").join("");
          if (delTxt.length > 0 && insTxt.length > 0 && !/\s$/.test(delTxt) && !/^\s/.test(insTxt) && !",.;:!?)];".includes(insTxt[0])) {
            needSepSpace = true;
          }
        }
        const xmlDoc = delEl.ownerDocument;
        for (const r of findAllDescendants(delEl, "w:r")) {
          for (const dt of findAllDescendants(r, "w:delText")) {
            const tEl = xmlDoc.createElement("w:t");
            this._set_text_content(tEl, dt.textContent || "");
            if (dt.parentNode) {
              dt.parentNode.insertBefore(tEl, dt);
              dt.parentNode.removeChild(dt);
            }
          }
          const rPr = findChild(r, "w:rPr");
          if (rPr) {
            const uEl = findChild(rPr, "w:u");
            if (uEl) rPr.removeChild(uEl);
          }
          this._apply_run_props(r, { strike: true });
        }
        for (const child of Array.from(delEl.childNodes)) {
          delEl.removeChild(child);
          parent.insertBefore(child, delEl);
        }
        if (needSepSpace) {
          const sepR = xmlDoc.createElement("w:r");
          const sepT = xmlDoc.createElement("w:t");
          this._set_text_content(sepT, " ");
          sepR.appendChild(sepT);
          parent.insertBefore(sepR, delEl);
        }
        parent.removeChild(delEl);
      }
      for (const insEl of findAllDescendants(root, "w:ins")) {
        const parent = insEl.parentNode;
        if (!parent) continue;
        if (parent.tagName === "w:rPr" || parent.tagName === "w:trPr") {
          parent.removeChild(insEl);
          const gp = parent.parentNode;
          const hasChildren = Array.from(parent.childNodes).some(
            (n) => n.nodeType === 1
          );
          if (parent.tagName === "w:rPr" && gp && !hasChildren && (!parent.attributes || parent.attributes.length === 0)) {
            gp.removeChild(parent);
          }
          continue;
        }
        for (const r of findAllDescendants(insEl, "w:r")) {
          this._apply_run_props(r, {
            bold: true,
            underline: "single",
            color: "C00000"
          });
        }
        for (const child of Array.from(insEl.childNodes)) {
          insEl.removeChild(child);
          parent.insertBefore(child, insEl);
        }
        parent.removeChild(insEl);
      }
    }
    this._sync_fallbacks();
  }
  /**
   * True when the paragraph still carries visible content (w:t text, w:tab,
   * w:br) that is NOT wrapped in a tracked deletion — i.e. the paragraph
   * would render non-empty in the accepted document.
   */
  _paragraph_has_visible_content(p_elem) {
    for (const tag of ["w:t", "w:tab", "w:br"]) {
      const nodes = findAllDescendants(p_elem, tag);
      for (const node of nodes) {
        let is_deleted = false;
        let curr = node.parentNode;
        while (curr && curr !== p_elem.parentNode) {
          if (curr.tagName === "w:del") {
            is_deleted = true;
            break;
          }
          curr = curr.parentNode;
        }
        if (!is_deleted) {
          if (tag === "w:t" && !node.textContent) continue;
          return true;
        }
      }
    }
    return false;
  }
  /**
   * True when p_elem is the only <w:p> left inside its containing table cell
   * — the floor for paragraph removal.
   *
   * ECMA-376 requires every <w:tc> to hold at least one block-level element,
   * and Word treats a cell with none as a corrupt document. So accepting or
   * rejecting a paragraph mark must never remove a cell's last paragraph; the
   * marker is stripped instead, leaving the cell empty but valid
   * (BUG_adeu_accept_all_table_row_loss).
   *
   * Paragraphs outside a table are unaffected: the body may legitimately end
   * up with none.
   */
  _is_last_paragraph_in_cell(p_elem) {
    let container = p_elem.parentNode;
    while (container && container.tagName !== "w:tc" && container.tagName !== QN_W_TXBXCONTENT) {
      container = container.parentNode;
    }
    if (!container) return false;
    if (container.tagName === QN_W_TXBXCONTENT) {
      return findChildren(container, "w:p").length <= 1;
    }
    return findAllDescendants(container, "w:p").length <= 1;
  }
  /**
   * All contiguous same-author w:ins/w:del siblings that form one logical
   * modification block with `node` (a replacement's del+ins pair). Mirrors
   * the Python engine's _get_paired_nodes: comment range markers and
   * rPr/pPr are transparent; a different author or any other element breaks
   * the group.
   *
   * QA 2026-07-23 F1: the walk additionally continues ACROSS a paragraph
   * boundary when that boundary was introduced by this very replacement —
   * i.e. the neighbouring paragraph's tracked paragraph-mark <w:ins>
   * (pPr/rPr/w:ins) carries the same author and an id already in the group.
   * A multi-paragraph insertion spreads one insert id across several
   * paragraphs; without the crossing, only the sibling-contiguous portion of
   * the replacement resolved. Ordinary sibling pairing is unchanged: a
   * boundary with no matching tracked mark still breaks the group.
   */
  _get_paired_nodes(node) {
    const pairs = [];
    const author = node.getAttribute("w:author");
    const transparent = /* @__PURE__ */ new Set([
      "w:commentRangeStart",
      "w:commentRangeEnd",
      "w:commentReference",
      "w:rPr",
      "w:pPr"
    ]);
    const group_ids = /* @__PURE__ */ new Set();
    const add_id = (el) => {
      const id = el.getAttribute("w:id");
      if (id) group_ids.add(id);
    };
    add_id(node);
    const paragraph_of = (el) => {
      let cur = el;
      while (cur && cur.tagName !== "w:p") {
        cur = cur.parentNode;
      }
      return cur;
    };
    const mark_of = (p) => {
      const pPr = findChild(p, "w:pPr");
      const rPr = pPr ? findChild(pPr, "w:rPr") : null;
      return rPr ? findChild(rPr, "w:ins") : null;
    };
    const boundary_is_ours = (p) => {
      const mark = mark_of(p);
      if (!mark) return false;
      if (mark.getAttribute("w:author") !== author) return false;
      const mid = mark.getAttribute("w:id");
      return mid !== null && group_ids.has(mid);
    };
    const walk = (start, dir) => {
      let host = paragraph_of(start);
      let cur = dir === "next" ? start.nextSibling : start.previousSibling;
      while (true) {
        if (!cur) {
          if (!host) break;
          if (dir === "next") {
            let np = getNextElement(host);
            while (np && np.tagName !== "w:p") np = getNextElement(np);
            if (!np || !boundary_is_ours(np)) break;
            host = np;
            cur = np.firstChild;
          } else {
            if (!boundary_is_ours(host)) break;
            let pp = getPreviousElement(host);
            while (pp && pp.tagName !== "w:p") pp = getPreviousElement(pp);
            if (!pp) break;
            host = pp;
            cur = pp.lastChild;
          }
          continue;
        }
        if (cur.nodeType !== 1) {
          cur = dir === "next" ? cur.nextSibling : cur.previousSibling;
          continue;
        }
        const el = cur;
        if (transparent.has(el.tagName)) {
          cur = dir === "next" ? cur.nextSibling : cur.previousSibling;
          continue;
        }
        if ((el.tagName === "w:ins" || el.tagName === "w:del") && el.getAttribute("w:author") === author) {
          pairs.push(el);
          add_id(el);
          cur = dir === "next" ? cur.nextSibling : cur.previousSibling;
          continue;
        }
        break;
      }
    };
    walk(node, "next");
    walk(node, "prev");
    return pairs;
  }
  /**
   * All revision ids that resolve as ONE unit with `target_id`: the ids of
   * every contiguous same-author w:ins/w:del sibling of its elements (a
   * replacement's del+ins pair), plus the id itself.
   *
   * `part` scopes the lookup to one OPC part. Ids are numbered per part
   * (issue #114), so a group is only well-defined within one part — callers
   * that pass null accept matches from anywhere and must have established
   * the id is unambiguous first.
   */
  _resolution_group_ids(target_id, part = null) {
    const nodes = [
      ...this._revisionsByTagIn("w:ins", part),
      ...this._revisionsByTagIn("w:del", part)
    ].filter((n) => n.id === target_id).map((n) => n.el);
    const group = /* @__PURE__ */ new Set();
    if (nodes.length === 0) {
      const has_ppc = this._revisionsByTagIn("w:pPrChange", part).some(
        (n) => n.id === target_id
      );
      if (has_ppc) group.add(target_id);
      return group;
    }
    group.add(target_id);
    for (const node of nodes) {
      for (const paired of this._get_paired_nodes(node)) {
        const pid = paired.getAttribute("w:id");
        if (pid) group.add(pid);
      }
    }
    return group;
  }
  /**
   * Document-aware validation (QA 2026-07-19 ADEU-QA-004): a replacement's
   * del+ins pair carries two distinct ids but resolves as one unit, so a
   * batch that accepts one side and rejects the other is contradictory.
   * Rejecting it up front — before any action mutates the document — keeps
   * the batch transactional.
   *
   * `indices` as in validate_review_actions: caller-index space for the prose.
   */
  validate_action_pairing(actions, indices) {
    const errors = [];
    const gidx = (pos) => indices ? indices[pos] : pos;
    const group_first = /* @__PURE__ */ new Map();
    for (let pos = 0; pos < actions.length; pos++) {
      const act = actions[pos];
      if (act.type !== "accept" && act.type !== "reject") continue;
      const raw_id = String(act.target_id ?? "");
      if (raw_id.startsWith("Com:")) continue;
      const target_id = raw_id.startsWith("Chg:") ? raw_id.slice(4) : raw_id;
      const { part: requested_part, error: part_error } = this._action_part_filter(act);
      if (part_error) continue;
      let scope = requested_part;
      if (scope === null) {
        const parts_with_id = this._parts_holding_id(target_id);
        if (parts_with_id.length !== 1) continue;
        scope = parts_with_id[0];
      }
      const group = this._resolution_group_ids(target_id, scope);
      if (group.size === 0) continue;
      const group_key = (gid) => `${scope}\0${gid}`;
      let conflict = null;
      for (const gid of group) {
        const prior = group_first.get(group_key(gid));
        if (prior !== void 0 && prior[1] !== act.type) {
          conflict = prior;
          break;
        }
      }
      if (conflict !== null) {
        const [first_pos, first_type, first_id] = conflict;
        errors.push(
          `- Action ${gidx(pos) + 1} Failed: conflicting actions on one replacement \u2014 Action ${gidx(first_pos) + 1} applies '${first_type}' to Chg:${first_id}, and Chg:${target_id} is part of the same change (a replacement's contiguous del+ins pair resolves as one unit, so '${first_type}' already decides both sides). Accepting one side and rejecting the other is contradictory \u2014 decide the outcome and submit exactly one action for the pair.`
        );
        continue;
      }
      for (const gid of group) {
        if (!group_first.has(group_key(gid))) {
          group_first.set(group_key(gid), [pos, act.type, target_id]);
        }
      }
    }
    return errors;
  }
  /**
   * Returns [applied, skipped, already_resolved]. `applied` counts actions
   * that caused an observable state transition; an action naming an id an
   * earlier action of this batch already resolved (via its replacement pair)
   * is counted in `already_resolved` instead — never as applied
   * (QA 2026-07-19 ADEU-QA-004).
   */
  /**
   * ONE preorder walk collecting every revision element, bucketed by tag in
   * document order (so each bucket equals what findAllDescendants would have
   * returned for that tag), with ids read once and ins/del nesting recorded.
   *
   * Driven by an explicit cursor stack over childNodes arrays rather than
   * sibling pointers — fast-xml's nextSibling is an indexOf scan, which would
   * make the walk itself quadratic (see docx/cell-anchor.ts).
   */
  _buildRevisionIndex(storyRoots) {
    const byTag = /* @__PURE__ */ new Map();
    for (const tag of ALL_REVISION_TAGS) byTag.set(tag, []);
    const roots = [];
    for (const [root, part] of storyRoots) {
      const od = root.ownerDocument;
      roots.push({
        el: root,
        doc: od,
        inc: typeof od?._inc === "number" ? od._inc : null
      });
      const nodes = [root];
      const cursors = [0];
      const openRevisions = [];
      const openAtDepth = [];
      while (nodes.length) {
        const top = nodes.length - 1;
        const children = nodes[top].childNodes;
        if (!children || cursors[top] >= children.length) {
          nodes.pop();
          cursors.pop();
          while (openAtDepth.length && openAtDepth[openAtDepth.length - 1] > nodes.length) {
            openAtDepth.pop();
            openRevisions.pop();
          }
          continue;
        }
        const child = children[cursors[top]++];
        if (child.nodeType !== 1) continue;
        if (child.tagName === "mc:Fallback" && nodes[top]?.tagName === "mc:AlternateContent" && activeAlternateContentBranch(nodes[top]) !== child) {
          continue;
        }
        const bucket = byTag.get(child.tagName);
        let entry = null;
        if (bucket) {
          entry = {
            el: child,
            id: child.getAttribute("w:id"),
            part,
            nested: []
          };
          bucket.push(entry);
        }
        const isRevisionNode = child.tagName === "w:ins" || child.tagName === "w:del";
        if (entry && isRevisionNode) {
          for (const ancestor of openRevisions) ancestor.nested.push(entry);
        }
        nodes.push(child);
        cursors.push(0);
        if (entry && isRevisionNode) {
          openRevisions.push(entry);
          openAtDepth.push(nodes.length);
        }
      }
    }
    return { roots, byTag };
  }
  /** Cached revision index, rebuilt when any story part changed (or was
   *  swapped out by a rollback), or the set of story parts itself changed,
   *  since the last build. */
  _getRevisionIndex() {
    const storyRoots = this._story_roots();
    const cached = this._revisionIndex;
    const cacheValid = cached !== null && cached.roots.length === storyRoots.length && cached.roots.every((r, i2) => {
      const el = storyRoots[i2][0];
      const od = el.ownerDocument;
      return r.el === el && r.doc === od && r.inc !== null && typeof od?._inc === "number" && r.inc === od._inc;
    });
    if (cacheValid) return cached;
    const built = this._buildRevisionIndex(storyRoots);
    this._revisionIndex = built;
    return built;
  }
  /** Revision elements of `tag` across every story part, per-part document
   *  order, id already read. */
  _revisionsByTag(tag) {
    return this._getRevisionIndex().byTag.get(tag) ?? [];
  }
  /** As _revisionsByTag, filtered to one OPC part (normalized path). A null
   *  part means no filter. */
  _revisionsByTagIn(tag, part) {
    const all = this._revisionsByTag(tag);
    if (part === null) return all;
    return all.filter((n) => n.part === part);
  }
  /**
   * Distinct normalized part paths holding a revision element (w:ins/w:del or
   * a format-change record) with `target_id`, in story-root order. More than
   * one entry means the bare id is ambiguous (issue #114): ids are numbered
   * per part.
   */
  _parts_holding_id(target_id) {
    const parts = [];
    for (const tag of ALL_REVISION_TAGS) {
      for (const n of this._revisionsByTag(tag)) {
        if (n.id === target_id && !parts.includes(n.part)) parts.push(n.part);
      }
    }
    return parts;
  }
  /**
   * Resolves an accept/reject action's optional `part` selector to a
   * normalized story-part path, or an error string when it names no part a
   * targeted action can address. `part: null` = no restriction (bare id).
   */
  _action_part_filter(action) {
    const raw = action.part;
    if (raw === void 0 || raw === null || raw === "") {
      return { part: null };
    }
    const story_parts = this._story_roots().map(([, name]) => name);
    if (typeof raw !== "string") {
      return {
        part: null,
        error: `\`part\` must be a string naming a package part (one of: ${story_parts.join(", ")}).`
      };
    }
    const wanted = normalize_part_name(raw);
    if (!story_parts.includes(wanted)) {
      return {
        part: null,
        error: `part '${raw}' is not a package part that can carry tracked changes. Parts addressable by accept/reject: ${story_parts.join(", ")}.`
      };
    }
    return { part: wanted };
  }
  /** Distinct tracked-change ids (w:id on w:ins/w:del/w:pPrChange) across
   *  every story part. */
  _existing_change_ids() {
    const ids = /* @__PURE__ */ new Set();
    for (const tag of ALL_REVISION_TAGS) {
      for (const n of this._revisionsByTag(tag)) {
        if (n.id) ids.add(n.id);
      }
    }
    return Array.from(ids).sort((a, b) => {
      const na = /^\d+$/.test(a) ? parseInt(a, 10) : 0;
      const nb = /^\d+$/.test(b) ? parseInt(b, 10) : 0;
      return na - nb || a.localeCompare(b);
    });
  }
  /**
   * Batch-level advisory for the "stranded comment anchor" shape (demo run
   * 2026-08-12, defect B).
   *
   * Editing around a foreign comment — deleting the words before its anchor
   * and the words after it, while keeping the anchored phrase so the comment
   * survives — is a legitimate move, and each of those deletions is legal on
   * its own. Nothing cross-checked them against each other, so a batch could
   * leave "...shall not be disclosed Attorney's Eyes Only ;" behind and report
   * two cleanly applied edits. The caller never learned the sentence it wrote
   * is gibberish once accepted.
   *
   * So: warn, never reject. The condition is deliberately narrow, because a
   * false positive here trains the caller to ignore the warning:
   *   - the anchored text must SURVIVE (text deleted along with its comment
   *     is the normal case and is already reported elsewhere),
   *   - there must be deleted text on BOTH sides of it in its own paragraph,
   *   - and at least one of those deletions must come from THIS batch, so a
   *     condition the caller inherited is not re-reported on every batch.
   *
   * `watermark` is the engine's revision-id counter as it stood before the
   * batch: every id above it was minted by this batch (ids are monotonic, and
   * a rejected batch restores the counter along with the DOM).
   */
  _warn_stranded_comment_anchors(watermark) {
    let starts;
    try {
      starts = findAllDescendants(this.doc.element, "w:commentRangeStart");
    } catch {
      return;
    }
    if (starts.length === 0) return;
    const order = (p) => {
      const seq = /* @__PURE__ */ new Map();
      let i2 = 0;
      const walk = (node) => {
        seq.set(node, i2++);
        for (let c = node.firstChild; c; c = c.nextSibling) {
          if (c.nodeType === 1) walk(c);
        }
      };
      walk(p);
      return seq;
    };
    const paragraphOf = (el) => {
      let n = el.parentNode;
      while (n && n.nodeType === 1) {
        if (n.tagName === "w:p") return n;
        n = n.parentNode;
      }
      return null;
    };
    const hasDeletedAncestorWithin = (el, root) => {
      let n = el.parentNode;
      while (n && n.nodeType === 1 && n !== root) {
        if (n.tagName === "w:del") return true;
        n = n.parentNode;
      }
      return false;
    };
    let authors = null;
    const stranded = [];
    for (const start of starts) {
      const cid = start.getAttribute("w:id");
      if (!cid) continue;
      const para = paragraphOf(start);
      if (!para) continue;
      const end = findAllDescendants(para, "w:commentRangeEnd").find(
        (e) => e.getAttribute("w:id") === cid
      );
      if (!end) continue;
      const seq = order(para);
      const startPos = seq.get(start);
      const endPos = seq.get(end);
      if (startPos === void 0 || endPos === void 0 || endPos < startPos) {
        continue;
      }
      let surviving = "";
      for (const t of findAllDescendants(para, "w:t")) {
        const pos = seq.get(t);
        if (pos === void 0 || pos < startPos || pos > endPos) continue;
        if (hasDeletedAncestorWithin(t, para)) continue;
        surviving += t.textContent || "";
      }
      if (!surviving.trim()) continue;
      let deletedBefore = false;
      let deletedAfter = false;
      let ownedByThisBatch = false;
      for (const del of findAllDescendants(para, "w:del")) {
        const pos = seq.get(del);
        if (pos === void 0) continue;
        const side = pos < startPos ? "before" : pos > endPos ? "after" : null;
        if (!side) continue;
        const hasText2 = findAllDescendants(del, "w:delText").some(
          (d) => (d.textContent || "").trim()
        );
        if (!hasText2) continue;
        if (side === "before") deletedBefore = true;
        else deletedAfter = true;
        const rid = del.getAttribute("w:id") || "";
        if (/^\d+$/.test(rid) && parseInt(rid, 10) > watermark) {
          ownedByThisBatch = true;
        }
      }
      if (deletedBefore && deletedAfter && ownedByThisBatch) {
        if (authors === null) authors = this._comment_authors();
        stranded.push([cid, surviving.trim()]);
      }
    }
    for (const [cid, text] of stranded) {
      const who = authors?.[cid];
      const label = who ? `comment Com:${cid} (by ${who})` : `comment Com:${cid}`;
      this.skipped_details.push(
        `- Warning: this batch deleted text on both sides of ${label} but left its anchored text "${truncate_middle(text, 60)}" in place, so once the changes are accepted that text stands alone in its sentence. If you kept it to preserve the comment's anchor, re-read the sentence; if you meant to remove the clause, extend one edit over the anchored text too. The edits themselves were applied.`
      );
    }
  }
  /** Public, read-only view of the document's tracked-change ids — the ledger
   *  (A1) filters against it so a stale bubble id never reaches the agent. */
  existing_change_ids() {
    return this._existing_change_ids();
  }
  /** Comment ids present in the document, sorted for display. */
  _existing_comment_ids() {
    let ids = [];
    try {
      ids = Object.keys(extract_comments_data(this.doc.pkg));
    } catch {
      ids = [];
    }
    return ids.sort((a, b) => {
      const na = /^\d+$/.test(a) ? parseInt(a, 10) : 0;
      const nb = /^\d+$/.test(b) ? parseInt(b, 10) : 0;
      return na - nb || a.localeCompare(b);
    });
  }
  /**
   * comment id -> author, for attributing a removal to a human. Callers that
   * also need the id SET derive it from `Object.keys` rather than calling
   * `_existing_comment_ids` as well: each call re-parses the comments part.
   */
  _comment_authors() {
    const out = {};
    try {
      for (const [cid, data] of Object.entries(extract_comments_data(this.doc.pkg))) {
        out[cid] = data?.author || "Unknown";
      }
    } catch {
    }
    return out;
  }
  /**
   * Renders removed comments WITH their authors: an anonymous "removed comment
   * Com:1" reads like the engine's own bookkeeping, which is exactly how the
   * reported run rationalised destroying the reviewer's comment as success (B2).
   * "comment Com:1 (by Sarah Chen)" cannot be misread.
   */
  static _describe_removed_comments(removed, authors) {
    const ids = [...removed].sort((a, b) => {
      const na = /^\d+$/.test(a) ? parseInt(a, 10) : 0;
      const nb = /^\d+$/.test(b) ? parseInt(b, 10) : 0;
      return na - nb || a.localeCompare(b);
    });
    const rendered = ids.map((cid) => authors[cid] ? `Com:${cid} (by ${authors[cid]})` : `Com:${cid}`).join(", ");
    return `${ids.length === 1 ? "comment" : "comments"} ${rendered}`;
  }
  static _format_id_list(ids, prefix, limit = 20) {
    const shown = ids.slice(0, limit);
    let rendered = shown.map((i2) => `${prefix}${i2}`).join(", ");
    if (ids.length > shown.length) {
      rendered += `, \u2026 (+${ids.length - shown.length} more)`;
    }
    return rendered;
  }
  /**
   * Self-service diagnostic for accept/reject/reply on an id that resolved
   * nothing. The other errors in this engine explain WHY and HOW to recover;
   * this path used to emit only "Target ID X not found" with no way to find a
   * valid id (QA 2026-07-22 bug #3). Names the expected id kind, lists the ids
   * that actually exist, flags the common change/comment id mix-up, and points
   * at the command that prints current ids. `lead` is the full sentence
   * prefix (e.g. "- Action 3 Failed:") so callers can match the surrounding
   * error style.
   */
  _action_not_found_error(raw_id, type, lead = "- Failed to apply action:") {
    const change_ids = this._existing_change_ids();
    const comment_ids = this._existing_comment_ids();
    const has_prefix = raw_id.startsWith("Chg:") || raw_id.startsWith("Com:");
    const bare = raw_id.replace(/^(Chg:|Com:)/, "");
    const find_hint = this.id_discovery_hint || "Call `read_docx` with `mode='changes'` on the document again to list the current change (Chg:) and comment (Com:) ids \u2014 ids shift between document states.";
    if (type === "reply") {
      const echo2 = has_prefix ? raw_id : `Com:${bare}`;
      if (change_ids.includes(bare)) {
        return `${lead} reply on ${echo2} \u2014 Chg:${bare} is a tracked-change id, not a comment. \`reply\` adds to an existing comment thread (Com:\u2026); to comment on a change instead, apply a modify with a \`comment\`. ${find_hint}`;
      }
      const avail2 = comment_ids.length > 0 ? `Comment ids in this document: ${_RedlineEngine._format_id_list(comment_ids, "Com:")}. ` : "This document has no comments to reply to. ";
      return `${lead} reply on ${echo2} \u2014 no comment with that id exists. ${avail2}${find_hint}`;
    }
    const echo = has_prefix ? raw_id : `Chg:${bare}`;
    if (comment_ids.includes(bare)) {
      return `${lead} ${type} on ${echo} \u2014 Com:${bare} is a comment id, not a tracked change. accept/reject act on tracked changes (Chg:\u2026); to respond to a comment use \`reply\`. ${find_hint}`;
    }
    const avail = change_ids.length > 0 ? `Tracked-change ids in this document: ${_RedlineEngine._format_id_list(change_ids, "Chg:")}. ` : "This document has no tracked changes. ";
    return `${lead} ${type} on ${echo} \u2014 no tracked change with that id exists (it may already have been accepted or rejected, or the id is stale). ${avail}${find_hint}`;
  }
  /** Not-found variant for an action that named an explicit `part` (issue
   *  #114): says where the id DOES live instead of denying it exists. */
  _not_found_in_part_error(raw_id, type, part, lead = "- Failed to apply action:") {
    const bare = raw_id.replace(/^(Chg:|Com:)/, "");
    const echo = raw_id.startsWith("Chg:") ? raw_id : `Chg:${bare}`;
    const elsewhere = this._parts_holding_id(bare);
    const where = elsewhere.length > 0 ? `Revisions with that id exist in: ${elsewhere.join(", ")}. ` : "";
    const find_hint = this.id_discovery_hint || "Call `read_docx` with `mode='changes'` on the document again to list the current change (Chg:) and comment (Com:) ids \u2014 ids shift between document states.";
    return `${lead} ${type} on ${echo} \u2014 no tracked change with w:id=${bare} exists in part '${part}'. ${where}${find_hint}`;
  }
  /**
   * Refusal for a bare id matching revisions in several OPC parts (issue
   * #114). Mirrors the same-id-different-authors guard's principle: when an
   * id cannot name one change, refuse rather than guess — but unlike that
   * terminal case, this one is actionable, so the message says exactly how.
   */
  _ambiguous_part_error(raw_id, type, parts, lead) {
    const bare = raw_id.replace(/^Chg:/, "");
    return `${lead} ${type} on Chg:${bare} is ambiguous: revisions with w:id=${bare} exist in ${parts.length} document parts (${parts.join(", ")}). Revision ids are numbered per part, so the bare id cannot name one change. Re-issue the action with \`part\` set to the part whose change you mean, e.g. {"type": "${type}", "target_id": "${bare}", "part": "${parts[0]}"}.`;
  }
  /** `indices` as in validate_review_actions: caller-index space for the prose. */
  apply_review_actions(actions, indices) {
    const gidx = (pos) => indices ? indices[pos] : pos;
    let applied = 0;
    let skipped = 0;
    let already_resolved = 0;
    this._last_action_reports = [];
    const resolved_history = /* @__PURE__ */ new Map();
    const sortedActions = actions.map((action, pos) => ({ action, pos })).sort((a, b) => {
      const aPri = a.action.type === "reply" ? 0 : 1;
      const bPri = b.action.type === "reply" ? 0 : 1;
      if (aPri !== bPri) {
        return aPri - bPri;
      }
      return a.pos - b.pos;
    });
    for (const { action, pos } of sortedActions) {
      const type = action.type;
      if (type === "reply") {
        const cid = action.target_id.replace("Com:", "");
        if (!this._existing_comment_ids().includes(cid)) {
          skipped++;
          this.skipped_details.push(
            this._action_not_found_error(
              action.target_id,
              "reply",
              `- Action ${gidx(pos) + 1} Failed:`
            )
          );
          continue;
        }
        let new_id;
        try {
          new_id = this.comments_manager.addComment(
            this.author,
            action.text,
            cid,
            this.timestamp
          );
        } catch (e) {
          if (e instanceof CommentThreadingError) {
            skipped++;
            this.skipped_details.push(
              `- Action ${gidx(pos) + 1} Failed: reply on ${action.target_id} \u2014 ${e.message}`
            );
            continue;
          }
          throw e;
        }
        this._anchor_reply_comment(cid, new_id);
        applied++;
        const comLabel = action.target_id.startsWith("Com:") ? action.target_id : `Com:${cid}`;
        this._last_action_reports.push({
          index: gidx(pos),
          type: "reply",
          target_id: comLabel,
          resolved_ids: [comLabel],
          status: "applied"
        });
        continue;
      }
      const target_id = action.target_id.replace("Chg:", "");
      const { part: requested_part, error: part_error } = this._action_part_filter(action);
      if (part_error) {
        skipped++;
        this.skipped_details.push(
          `- Action ${gidx(pos) + 1} Failed: ${type} on ${action.target_id} \u2014 ${part_error}`
        );
        continue;
      }
      const prior = resolved_history.get(target_id);
      if (prior !== void 0 && (requested_part === null || requested_part === prior.part)) {
        if (prior.type === type) {
          already_resolved++;
          this.skipped_details.push(
            `- Note: Action ${gidx(pos) + 1} ('${type}' on ${action.target_id}) had no additional effect \u2014 the change was already resolved together with its replacement pair by an earlier action in this batch. Counted as already_resolved, not applied.`
          );
          continue;
        }
        this.skipped_details.push(
          `- Action ${gidx(pos) + 1} Failed: contradictory action \u2014 '${type}' on ${action.target_id}, but the change was already resolved as '${prior.type}' together with its replacement pair by an earlier action in this batch.`
        );
        skipped++;
        continue;
      }
      const parts_with_id = this._parts_holding_id(target_id);
      let acting_part = requested_part;
      if (acting_part === null) {
        if (parts_with_id.length > 1) {
          skipped++;
          this.skipped_details.push(
            this._ambiguous_part_error(
              action.target_id,
              type,
              parts_with_id,
              `- Action ${gidx(pos) + 1} Failed:`
            )
          );
          continue;
        }
        acting_part = parts_with_id.length === 1 ? parts_with_id[0] : null;
      }
      const all_ins = this._revisionsByTagIn("w:ins", acting_part).filter((n) => n.id === target_id).map((n) => n.el);
      const all_del = this._revisionsByTagIn("w:del", acting_part).filter((n) => n.id === target_id).map((n) => n.el);
      const all_nodes = [...all_ins, ...all_del];
      const direct_ppc = PPC_TAGS.flatMap(
        (tag) => this._revisionsByTagIn(tag, acting_part).filter((n) => n.id === target_id).map((n) => n.el)
      );
      if (all_nodes.length === 0 && direct_ppc.length === 0) {
        skipped++;
        this.skipped_details.push(
          // Indexed lead, as the reply branch above and Python
          // (engine.py:5246) already do: the failure envelope reads the
          // caller's index back out of this prose, and an unnumbered skip is
          // blamed on change #1.
          requested_part !== null ? this._not_found_in_part_error(
            action.target_id,
            type,
            requested_part,
            `- Action ${gidx(pos) + 1} Failed:`
          ) : this._action_not_found_error(
            action.target_id,
            type,
            `- Action ${gidx(pos) + 1} Failed:`
          )
        );
        continue;
      }
      const dup_authors = Array.from(
        new Set(
          [...all_nodes, ...direct_ppc].map(
            (n) => n.getAttribute("w:author") || "Unknown"
          )
        )
      ).sort();
      if (dup_authors.length > 1) {
        skipped++;
        this.skipped_details.push(
          `- Failed to apply action: ${type} on Chg:${target_id} is ambiguous. The document contains ${all_nodes.length} tracked-change elements sharing w:id=${target_id} from different authors (${dup_authors.join(", ")}) \u2014 duplicate revision IDs produced outside this engine (e.g. by a document merge or copy-paste). Acting on this ID would resolve all of them at once. Resolve these changes individually in Word, or apply the intended outcome as an explicit text edit instead.`
        );
        continue;
      }
      const group_ids = /* @__PURE__ */ new Set([target_id]);
      for (const node of all_nodes) {
        for (const paired of this._get_paired_nodes(node)) {
          const pid = paired.getAttribute("w:id");
          if (pid) group_ids.add(pid);
        }
      }
      const indexedRevisionNodes = REVISION_NODE_TAGS.flatMap(
        (tag) => this._revisionsByTagIn(tag, acting_part)
      );
      let group_size = -1;
      while (group_size !== group_ids.size) {
        group_size = group_ids.size;
        for (const entry of indexedRevisionNodes) {
          if (!entry.id || !group_ids.has(entry.id)) continue;
          for (const nested of entry.nested) {
            if (nested.id) group_ids.add(nested.id);
          }
        }
      }
      const group_nodes = [];
      for (const tag of REVISION_NODE_TAGS) {
        for (const entry of this._revisionsByTagIn(tag, acting_part)) {
          if (entry.id && group_ids.has(entry.id)) group_nodes.push(entry.el);
        }
      }
      const group_ppc = PPC_TAGS.flatMap(
        (tag) => this._revisionsByTagIn(tag, acting_part).filter((entry) => entry.id !== null && group_ids.has(entry.id)).map((entry) => entry.el)
      );
      const host_p = (() => {
        let curr = all_nodes[0] ?? direct_ppc[0] ?? null;
        while (curr) {
          if (curr.nodeType === 1 && curr.tagName === "w:p")
            return curr;
          curr = curr.parentNode;
        }
        return null;
      })();
      const resolved_now = /* @__PURE__ */ new Set();
      for (const node of [...group_nodes, ...group_ppc]) {
        const rid = node.getAttribute("w:id");
        if (rid) resolved_now.add(rid);
      }
      const comment_authors_before = this._comment_authors();
      const comments_before = new Set(Object.keys(comment_authors_before));
      const rejected_mark_hosts = [];
      const sorted_nodes = [...group_nodes].sort((a, b) => {
        const a_is_del_pm = a.tagName === "w:del" && a.parentNode?.tagName === "w:rPr" && a.parentNode?.parentNode?.tagName === "w:pPr";
        const b_is_del_pm = b.tagName === "w:del" && b.parentNode?.tagName === "w:rPr" && b.parentNode?.parentNode?.tagName === "w:pPr";
        if (a_is_del_pm && !b_is_del_pm) return -1;
        if (!a_is_del_pm && b_is_del_pm) return 1;
        return 0;
      });
      for (const node of sorted_nodes) {
        const is_ins = node.tagName === "w:ins";
        const parent_tag = node.parentNode ? node.parentNode.tagName : "";
        const is_trPr = parent_tag === "w:trPr";
        const is_paragraph_mark = parent_tag === "w:rPr" && !!node.parentNode?.parentNode && node.parentNode.parentNode.tagName === "w:pPr";
        if (type === "accept") {
          if (is_ins) {
            if (is_trPr) node.parentNode?.removeChild(node);
            else {
              while (node.firstChild)
                node.parentNode?.insertBefore(node.firstChild, node);
              node.parentNode?.removeChild(node);
            }
          } else {
            this._clean_wrapping_comments(node);
            this._delete_comments_in_element(node);
            if (is_trPr) {
              const tr = node.parentNode?.parentNode;
              tr?.parentNode?.removeChild(tr);
            } else {
              node.parentNode?.removeChild(node);
            }
          }
        } else if (type === "reject") {
          if (is_ins) {
            if (is_paragraph_mark) {
              let host = node.parentNode;
              node.parentNode?.removeChild(node);
              host = host?.parentNode;
              host = host?.parentNode;
              if (host && host.tagName === "w:p") {
                rejected_mark_hosts.push(host);
              }
              continue;
            }
            this._clean_wrapping_comments(node);
            this._delete_comments_in_element(node);
            if (is_trPr) {
              const tr = node.parentNode?.parentNode;
              tr?.parentNode?.removeChild(tr);
            } else node.parentNode?.removeChild(node);
          } else {
            if (is_trPr) node.parentNode?.removeChild(node);
            else if (is_paragraph_mark) {
              const rPr = node.parentNode;
              const pPr = rPr ? rPr.parentNode : null;
              const hostP = pPr ? pPr.parentNode : null;
              if (hostP && hostP.tagName === "w:p") {
                const allChildren = Array.from(hostP.childNodes);
                const delNodes = allChildren.filter(
                  (c) => c.nodeType === 1 && c.tagName === "w:del"
                );
                if (delNodes.length > 0) {
                  const lastDel = delNodes[delNodes.length - 1];
                  const lastDelIdx = allChildren.indexOf(lastDel);
                  const trailingChildren = allChildren.slice(lastDelIdx + 1);
                  const hasContent = trailingChildren.some(
                    (c) => c.nodeType === 1 && (c.tagName === "w:r" || c.tagName === "w:sdt" || c.getElementsByTagName("w:t").length > 0)
                  );
                  if (hasContent && hostP.parentNode) {
                    const doc = hostP.ownerDocument;
                    const newP = doc.createElement("w:p");
                    const newPPr = pPr.cloneNode(true);
                    const newRPr = findChild(newPPr, "w:rPr");
                    if (newRPr) {
                      const dm = findChild(newRPr, "w:del");
                      if (dm) newRPr.removeChild(dm);
                    }
                    newP.appendChild(newPPr);
                    for (const c of trailingChildren) {
                      hostP.removeChild(c);
                      newP.appendChild(c);
                    }
                    hostP.parentNode.insertBefore(newP, hostP.nextSibling);
                  }
                }
              }
              node.parentNode?.removeChild(node);
            } else {
              const delTexts = Array.from(
                node.getElementsByTagName("w:delText")
              );
              for (const dt of delTexts) {
                const t = dt.ownerDocument.createElement("w:t");
                t.textContent = dt.textContent;
                if (dt.hasAttribute("xml:space"))
                  t.setAttribute("xml:space", "preserve");
                dt.parentNode?.replaceChild(t, dt);
              }
              while (node.firstChild)
                node.parentNode?.insertBefore(node.firstChild, node);
              node.parentNode?.removeChild(node);
            }
          }
        }
      }
      this._resolve_rejected_mark_hosts(rejected_mark_hosts);
      for (const ppc of group_ppc) {
        if (type === "accept") {
          ppc.parentNode?.removeChild(ppc);
        } else if (ppc.tagName === "w:pPrChange") {
          this._revert_ppr_change(ppc);
        } else {
          this._revert_props_change(ppc);
        }
      }
      for (const rid of resolved_now) {
        resolved_history.set(rid, { type, part: acting_part });
      }
      applied++;
      const resLabels = Array.from(resolved_now).filter(Boolean).sort((a, b) => Number(a) - Number(b)).map((r) => `Chg:${r}`);
      this._last_action_reports.push({
        index: gidx(pos),
        type,
        target_id: action.target_id,
        resolved_ids: resLabels.length > 0 ? resLabels : [
          action.target_id.startsWith("Chg:") ? action.target_id : `Chg:${target_id}`
        ],
        status: "applied"
      });
      if (comments_before.size > 0) {
        const after = new Set(this._existing_comment_ids());
        const removed = Array.from(comments_before).filter((c) => !after.has(c));
        if (removed.length > 0) {
          this.skipped_details.push(
            `- Note: ${type} on ${action.target_id} also removed ${_RedlineEngine._describe_removed_comments(removed, comment_authors_before)} (including any reply thread) because its anchor was inside the resolved change. This note is informational \u2014 the action itself succeeded.`
          );
        }
      }
      if (action.comment && String(action.comment).trim()) {
        const pos_label = gidx(pos) + 1;
        const anchor = host_p ? Array.from(host_p.childNodes).find(
          (n) => n.tagName === "w:r"
        ) ?? null : null;
        if (host_p && anchor) {
          const cid = this._attach_comment(
            host_p,
            anchor,
            anchor,
            String(action.comment)
          );
          if (cid) {
            this.skipped_details.push(
              `- Note: Action ${pos_label} ('${type}' on ${action.target_id}) \u2014 rationale recorded as Com:${cid}.`
            );
          }
        } else {
          this.skipped_details.push(
            `- Note: Action ${pos_label} ('${type}' on ${action.target_id}) \u2014 the rationale could not be anchored (the resolved text left no surviving run); the ${type} itself succeeded.`
          );
        }
      }
    }
    if (applied > 0) {
      this._prune_empty_paragraph_properties();
      this._sync_fallbacks();
    }
    return [applied, skipped, already_resolved];
  }
  _apply_table_edit(edit, rebuild_map) {
    const start_idx = edit._resolved_start_idx !== void 0 && edit._resolved_start_idx !== null ? edit._resolved_start_idx : edit._match_start_index || 0;
    const active_mapper = edit._active_mapper_ref || this.mapper;
    const [anchor_run, anchor_para] = active_mapper.get_insertion_anchor(
      start_idx,
      rebuild_map
    );
    let target_element = null;
    if (anchor_run) target_element = anchor_run._element;
    else if (anchor_para) target_element = anchor_para._element;
    if (!target_element) return false;
    let tr = target_element;
    while (tr && tr.tagName !== "w:tr") tr = tr.parentNode;
    if (!tr) return false;
    const row_rev_id = (edit._reserved_row_id ?? null) !== null ? String(edit._reserved_row_id) : null;
    if (edit.type === "delete_row") {
      let trPr = findChild(tr, "w:trPr");
      if (!trPr) {
        trPr = tr.ownerDocument.createElement("w:trPr");
        tr.insertBefore(trPr, tr.firstChild);
      }
      trPr.appendChild(this._create_track_change_tag("w:del", "", row_rev_id));
      return true;
    } else if (edit.type === "insert_row") {
      const new_tr = tr.ownerDocument.createElement("w:tr");
      const trPr = tr.ownerDocument.createElement("w:trPr");
      new_tr.appendChild(trPr);
      trPr.appendChild(this._create_track_change_tag("w:ins", "", row_rev_id));
      const anchor_cols = findAllDescendants(tr, "w:tc").filter(
        (tc) => tc.parentNode === tr
      ).length;
      let cell_values = Array.isArray(edit.cells) ? [...edit.cells] : [];
      if (anchor_cols > 0) {
        while (cell_values.length < anchor_cols) cell_values.push("");
        cell_values = cell_values.slice(0, anchor_cols);
      }
      for (const value of cell_values) {
        const cellText = value.replaceAll(PAGE_BREAK_TOKEN, "");
        const tc = tr.ownerDocument.createElement("w:tc");
        const p = tr.ownerDocument.createElement("w:p");
        const r = tr.ownerDocument.createElement("w:r");
        const t = tr.ownerDocument.createElement("w:t");
        t.textContent = cellText;
        if (cellText.trim() !== cellText)
          t.setAttribute("xml:space", "preserve");
        r.appendChild(t);
        p.appendChild(r);
        tc.appendChild(p);
        new_tr.appendChild(tc);
      }
      if (edit.position === "above") tr.parentNode?.insertBefore(new_tr, tr);
      else insertAfter(new_tr, tr);
      return true;
    }
    return false;
  }
  /**
   * True when [start_idx, start_idx + match_len) covers exactly one whole
   * paragraph's projected span.
   *
   * A markdown block marker only means "block" when the edit governs the whole
   * block. Gating the restyle on this is what stops a mid-paragraph fragment
   * from restyling its host: modify("Gamma", "- Delta") against "Alpha Gamma"
   * used to bullet the entire paragraph AND corrupt the deletion — the anchor
   * resolution split the run without rebuilding the map, so the <w:del> came
   * out empty and "Gamma" survived, projecting "* Alpha DeltaGamma". Mirrors
   * the Python engine's bounds test in _maybe_paragraph_replace.
   */
  _match_spans_whole_paragraph(active_mapper, start_idx, match_len) {
    const end_idx = start_idx + match_len;
    const bounds = /* @__PURE__ */ new Map();
    for (const s of active_mapper.spans) {
      if (s.paragraph === null || s.paragraph === void 0) continue;
      if (s.run === null && s.text === "\n\n") continue;
      const cur = bounds.get(s.paragraph);
      const real_lo = s.run !== null && s.run !== void 0 ? s.start : Infinity;
      if (cur === void 0) {
        bounds.set(s.paragraph, [s.start, s.end, real_lo]);
      } else {
        if (s.start < cur[0]) cur[0] = s.start;
        if (s.end > cur[1]) cur[1] = s.end;
        if (real_lo < cur[2]) cur[2] = real_lo;
      }
    }
    for (const [lo, hi, real_lo] of bounds.values()) {
      if (hi !== end_idx) continue;
      if (lo === start_idx || real_lo === start_idx) return true;
    }
    return false;
  }
  /**
   * Puts back the hyperlink / cross-reference / bookmark markers a plain
   * anchor matched across (DocumentMapper._get_plain_projection): each
   * marker's visible text is located in the replacement by aligning it with
   * the matched plain text, and the marker is written back in its place, so
   * the marker-preserving split leaves the link / field XML untouched.
   * Returns new_text unchanged when the anchor did not cross a marker, and
   * null when the replacement changes or drops a marker's visible text.
   * Python twin: same name.
   */
  static _restore_matched_whitespace(actual_doc_text, caller_target, new_text) {
    if (!new_text || !actual_doc_text || !caller_target) return new_text;
    if (!/[\r\n]/.test(caller_target) || !/[\r\n]/.test(new_text)) {
      return new_text;
    }
    const minLen = Math.min(caller_target.length, new_text.length);
    let pLen = 0;
    while (pLen < minLen && caller_target[pLen] === new_text[pLen]) {
      pLen++;
    }
    let sLen = 0;
    while (sLen < minLen - pLen && caller_target[caller_target.length - 1 - sLen] === new_text[new_text.length - 1 - sLen]) {
      sLen++;
    }
    if (pLen === 0 && sLen === 0) return new_text;
    const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const docPlain = actual_doc_text.replace(/(\*\*|__|_)/g, "");
    let prefix = new_text.slice(0, pLen);
    const middle = new_text.slice(
      pLen,
      sLen > 0 ? new_text.length - sLen : new_text.length
    );
    let suffix = sLen > 0 ? new_text.slice(new_text.length - sLen) : "";
    if (/[\r\n]/.test(prefix)) {
      const matches = Array.from(
        prefix.matchAll(/(\S+)([ \t]*[\r\n]+[ \t\r\n]*)/g)
      );
      for (const m of matches) {
        const leftTok = m[1];
        const nlWs = m[2];
        if (!docPlain.includes(leftTok + nlWs)) {
          const mDoc = docPlain.match(
            new RegExp(escapeRegExp(leftTok) + "([ \\t]+)")
          );
          if (mDoc) {
            prefix = prefix.replace(leftTok + nlWs, leftTok + mDoc[1]);
          }
        }
      }
    }
    if (/[\r\n]/.test(suffix)) {
      const matches = Array.from(
        suffix.matchAll(/([ \t]*[\r\n]+[ \t\r\n]*)(\S+)/g)
      );
      for (const m of matches) {
        const nlWs = m[1];
        const rightTok = m[2];
        if (!docPlain.includes(nlWs + rightTok)) {
          const mDoc = docPlain.match(
            new RegExp("([ \\t]+)" + escapeRegExp(rightTok))
          );
          if (mDoc) {
            suffix = suffix.replace(nlWs + rightTok, mDoc[1] + rightTok);
          }
        }
      }
    }
    return prefix + middle + suffix;
  }
  static _restore_matched_list_prefix(mapper, start_idx, actual_doc_text, caller_target, new_text) {
    if (!new_text || !caller_target || actual_doc_text === caller_target) {
      return new_text;
    }
    for (const s of mapper.spans) {
      if (s.start > start_idx) break;
      if (s.start === start_idx && s.run === null && s.canonical_prefix) {
        if (!actual_doc_text.startsWith(s.text) || caller_target.startsWith(s.text)) {
          return new_text;
        }
        const doc_body = actual_doc_text.slice(s.text.length);
        if (!doc_body || caller_target.length <= doc_body.length) {
          return new_text;
        }
        const caller_prefix = caller_target.slice(
          0,
          caller_target.length - doc_body.length
        );
        if (new_text.startsWith(caller_prefix)) {
          return s.text + new_text.slice(caller_prefix.length);
        }
        return new_text;
      }
    }
    return new_text;
  }
  static _reinject_anchor_markers(mapper, start, length, caller_target, new_text) {
    const has_marker = (s) => new RegExp(ANCHOR_MARKER_RE.source).test(s);
    if (!new_text || has_marker(caller_target || "")) return new_text;
    if (!has_marker(mapper.full_text.substring(start, start + length))) return new_text;
    const [plain, markers] = mapper.anchor_markers_in_range(start, length);
    if (markers.length === 0) return new_text;
    const norm_plain = normalize_smart_quotes(plain);
    const norm_target = normalize_smart_quotes(
      mapper._strip_markdown_formatting(caller_target)
    );
    const k = norm_target ? norm_plain.indexOf(norm_target) : -1;
    if (k >= 0) {
      new_text = plain.substring(0, k) + new_text + plain.substring(k + norm_target.length);
    }
    const dmp = new import_diff_match_patch2.diff_match_patch();
    const diffs = dmp.diff_main(norm_plain, normalize_smart_quotes(new_text));
    const new_pos = new Array(plain.length).fill(null);
    let p = 0;
    let n = 0;
    for (const [op, chunk] of diffs) {
      if (op === 0) {
        for (let j = 0; j < chunk.length; j++) new_pos[p + j] = n + j;
      }
      if (op !== 1) p += chunk.length;
      if (op !== -1) n += chunk.length;
    }
    const placements = [];
    for (const [marker, a, b] of markers) {
      if (a === b) {
        let pos;
        if (a < plain.length && new_pos[a] !== null) pos = new_pos[a];
        else if (a > 0 && new_pos[a - 1] !== null) pos = new_pos[a - 1] + 1;
        else pos = dmp.diff_xIndex(diffs, a);
        placements.push([pos, pos, marker]);
        continue;
      }
      const mapped = new_pos.slice(a, b);
      if (mapped.some((x2) => x2 === null) || mapped[mapped.length - 1] - mapped[0] !== b - a - 1) {
        return null;
      }
      placements.push([mapped[0], mapped[mapped.length - 1] + 1, marker]);
    }
    placements.sort((x2, y) => y[0] - x2[0] || y[1] - x2[1]);
    for (const [s, e, marker] of placements) {
      new_text = new_text.substring(0, s) + marker + new_text.substring(e);
    }
    return new_text;
  }
  _pre_resolve_heuristic_edit(edit) {
    if (!edit.target_text) return null;
    const is_regex = edit.regex || false;
    const match_mode = edit.match_mode || "strict";
    let matches = this.mapper.drop_virtual_only_matches(
      this.mapper.find_all_match_indices(edit.target_text, is_regex)
    );
    let use_clean_map = false;
    if (matches.length === 0) {
      if (!this.clean_mapper)
        this.clean_mapper = new DocumentMapper(this.doc, true);
      matches = this.clean_mapper.drop_virtual_only_matches(
        this.clean_mapper.find_all_match_indices(edit.target_text, is_regex)
      );
      if (matches.length > 0) use_clean_map = true;
      else return null;
    }
    const active_mapper = use_clean_map ? this.clean_mapper : this.mapper;
    let live_matches = [];
    for (const [s, match_len] of matches) {
      const realSpans = active_mapper.spans.filter(
        (span) => span.run !== null && span.end > s && span.start < s + match_len
      );
      if (realSpans.length === 0 || realSpans.some((span) => !span.del_id)) {
        live_matches.push([s, match_len]);
      }
    }
    if (live_matches.length === 0) return null;
    if (match_mode === "strict" || match_mode === "first") {
      live_matches = live_matches.slice(0, 1);
    }
    const all_sub_edits = [];
    for (const [start_idx, match_len] of live_matches) {
      const actual_doc_text = active_mapper.full_text.substring(
        start_idx,
        start_idx + match_len
      );
      let current_effective_new_text = edit.new_text || "";
      if (/^\{#cell:[^}]+\}$/.test(actual_doc_text.trim())) {
        let ins_text = current_effective_new_text;
        ins_text = ins_text.split(actual_doc_text.trim()).join("");
        const anchor_span = active_mapper.spans.find(
          (s) => s.start <= start_idx && start_idx < s.end && s.paragraph !== null
        );
        if (anchor_span && ins_text) {
          const existing_cell_text = active_mapper.spans.filter(
            (s) => s.end <= start_idx && s.run !== null && s.paragraph !== null && s.paragraph._element === anchor_span.paragraph._element
          ).map((s) => s.text).join("");
          if (existing_cell_text) {
            for (const candidate of [
              existing_cell_text,
              existing_cell_text.replace(/\s+$/, "")
            ]) {
              if (candidate && ins_text.startsWith(candidate)) {
                ins_text = ins_text.substring(candidate.length).replace(/^\s+/, "");
                break;
              }
            }
            if (ins_text && !/\s$/.test(existing_cell_text) && !/^\s/.test(ins_text)) {
              ins_text = " " + ins_text;
            }
          }
        }
        if (ins_text) {
          all_sub_edits.push({
            type: "modify",
            target_text: "",
            new_text: ins_text,
            comment: edit.comment,
            // Insert at the anchor token's start so the new run lands inside
            // the cell paragraph that get_insertion_anchor resolves there.
            _match_start_index: start_idx,
            _internal_op: "INSERTION",
            _active_mapper_ref: active_mapper
          });
        } else if (edit.comment) {
          all_sub_edits.push({
            type: "modify",
            target_text: "",
            new_text: "",
            comment: edit.comment,
            _match_start_index: start_idx,
            _internal_op: "COMMENT_ONLY",
            _active_mapper_ref: active_mapper
          });
        }
        continue;
      }
      if (is_regex && current_effective_new_text) {
        try {
          current_effective_new_text = actual_doc_text.replace(
            compileRegexWithInlineFlags(edit.target_text),
            current_effective_new_text
          );
        } catch (e) {
        }
        _RedlineEngine._flag_surviving_python_backreference(
          edit,
          current_effective_new_text
        );
      }
      current_effective_new_text = _RedlineEngine._restore_matched_list_prefix(
        active_mapper,
        start_idx,
        actual_doc_text,
        edit.target_text,
        current_effective_new_text
      );
      current_effective_new_text = restore_matched_typography(
        actual_doc_text,
        edit.target_text,
        current_effective_new_text
      );
      current_effective_new_text = _RedlineEngine._restore_matched_whitespace(
        actual_doc_text,
        edit.target_text,
        current_effective_new_text
      );
      const with_markers = _RedlineEngine._reinject_anchor_markers(
        active_mapper,
        start_idx,
        match_len,
        edit.target_text,
        current_effective_new_text
      );
      if (with_markers === null) continue;
      current_effective_new_text = with_markers;
      if (!edit._preview_span) {
        edit._preview_span = [start_idx, match_len];
        edit._preview_matched_text = actual_doc_text;
        edit._preview_new_text = current_effective_new_text;
        edit._preview_mapper_ref = active_mapper;
      }
      const [edit_target_clean, edit_target_style] = this._parse_markdown_style(
        edit.target_text
      );
      const [edit_new_clean, edit_new_style] = this._parse_markdown_style(
        current_effective_new_text
      );
      if (edit_target_style !== edit_new_style && this._match_spans_whole_paragraph(active_mapper, start_idx, match_len)) {
        const [actual_clean] = this._parse_markdown_style(actual_doc_text);
        const final_target = actual_clean;
        const final_new = edit_new_clean;
        const style_op = final_target === final_new ? "STYLE_ONLY" : "STYLE_AND_TEXT";
        const prefix_offset = actual_doc_text.indexOf(actual_clean);
        const effective_start_idx = start_idx + (prefix_offset !== -1 ? prefix_offset : 0);
        const resolved_style = edit_new_style !== null ? edit_new_style : "Normal";
        all_sub_edits.push({
          type: "modify",
          target_text: final_target,
          new_text: final_new,
          comment: edit.comment,
          _match_start_index: effective_start_idx,
          _internal_op: style_op,
          _new_style: resolved_style,
          _active_mapper_ref: active_mapper
        });
        continue;
      }
      for (const sub of this._resolve_single_match(
        edit,
        start_idx,
        match_len,
        active_mapper,
        actual_doc_text,
        current_effective_new_text
      )) {
        all_sub_edits.push(sub);
      }
    }
    if (all_sub_edits.length === 0) return null;
    if (match_mode === "all" || all_sub_edits.length > 1) return all_sub_edits;
    return all_sub_edits[0];
  }
  /**
   * Resolves an edit that keeps every structural marker it spans (same
   * cross-references, hyperlinks and images, in the same order) as one
   * sub-edit per CHANGED gap between the markers, so the markers' XML (REF
   * fields, w:hyperlink, drawings) is never touched. Without this, a kept
   * `[~2.1~](#_Ref1)` reached the whole-span markdown path (the `_` reads as
   * markup), the field result was track-deleted and the projection markup was
   * inserted as literal run text. A comment goes on the first changed gap, the
   * precedent the table-cell and paragraph splits set. Returns null when the
   * edit does not keep its markers. Python twin: same name.
   */
  _split_around_kept_markers(edit, start_idx, active_mapper, actual_doc_text, effective_new_text) {
    if (actual_doc_text === effective_new_text || !actual_doc_text.includes("](")) {
      return null;
    }
    const t_markers = [...actual_doc_text.matchAll(STRUCTURAL_MARKER_RE)];
    const n_markers = [...effective_new_text.matchAll(STRUCTURAL_MARKER_RE)];
    if (t_markers.length === 0 || t_markers.length !== n_markers.length || t_markers.some((m, k) => m[0] !== n_markers[k][0])) {
      return null;
    }
    const overlaps_virtual_pipe = active_mapper && active_mapper.spans.some(
      (s) => s.text === " | " && (s.run === null || s.run === void 0) && s.start < start_idx + actual_doc_text.length && s.end > start_idx
    );
    const span_all_gaps = Boolean(edit.comment) && this.commented_change_granularity === "word" && !overlaps_virtual_pipe;
    const sub_edits = [];
    let comment = span_all_gaps ? null : edit.comment;
    let t_pos = 0;
    let n_pos = 0;
    for (let k = 0; k <= t_markers.length; k++) {
      const t_m = t_markers[k];
      const n_m = n_markers[k];
      const t_gap = actual_doc_text.substring(t_pos, t_m ? t_m.index : actual_doc_text.length);
      const n_gap = effective_new_text.substring(n_pos, n_m ? n_m.index : effective_new_text.length);
      if (t_gap !== n_gap) {
        const gap_edit = { type: "modify", target_text: t_gap, new_text: n_gap, comment };
        comment = null;
        sub_edits.push(
          ...this._resolve_single_match(gap_edit, start_idx + t_pos, t_gap.length, active_mapper, t_gap, n_gap)
        );
      }
      if (t_m && n_m) {
        t_pos = t_m.index + t_m[0].length;
        n_pos = n_m.index + n_m[0].length;
      }
    }
    if (span_all_gaps && sub_edits.length > 0) {
      if (sub_edits.every((se) => se._internal_op === "COMMENT_ONLY")) {
        sub_edits[0].comment = edit.comment;
      } else {
        for (const sub_edit of sub_edits) {
          if (sub_edit._internal_op !== "COMMENT_ONLY") {
            sub_edit._group_comment = edit.comment;
          }
        }
      }
    }
    for (const sub_edit of sub_edits) sub_edit._split_group_id = start_idx;
    return sub_edits.length > 0 ? sub_edits : null;
  }
  /**
   * Resolves ONE occurrence of a heuristic edit into apply-ready sub-edits.
   * Python twin: RedlineEngine._resolve_single_match. Kept separate so the
   * structural-marker split (_split_around_kept_markers) can resolve each
   * changed gap through the same rules.
   */
  _resolve_single_match(edit, start_idx, match_len, active_mapper, actual_doc_text, current_effective_new_text) {
    const kept_marker_edits = this._split_around_kept_markers(
      edit,
      start_idx,
      active_mapper,
      actual_doc_text,
      current_effective_new_text
    );
    if (kept_marker_edits !== null) return kept_marker_edits;
    const out = [];
    if (actual_doc_text === current_effective_new_text || edit.target_text === current_effective_new_text) {
      out.push({
        type: "modify",
        target_text: actual_doc_text,
        new_text: actual_doc_text,
        comment: edit.comment,
        _match_start_index: start_idx,
        _internal_op: "COMMENT_ONLY",
        _active_mapper_ref: active_mapper
      });
      return out;
    }
    let overlaps_virtual_pipe = false;
    if (active_mapper) {
      overlaps_virtual_pipe = active_mapper.spans.some(
        (s) => s.text === " | " && (s.run === null || s.run === void 0) && s.start < start_idx + match_len && s.end > start_idx
      );
    }
    if (overlaps_virtual_pipe) {
      const actual_cells = actual_doc_text.split("|");
      const new_cells = current_effective_new_text.split("|");
      if (actual_cells.length !== new_cells.length) {
        throw new BatchValidationError([
          `Target text spans ${actual_cells.length} table cells, but replacement provides ${new_cells.length}. To modify text without altering table structure (rows or columns), ensure the replacement contains the exact same number of '|' separators (e.g., replace with 'CellC | ' to empty the second cell).`
        ]);
      }
      if (actual_cells.length > 1) {
        const sub_edits2 = [];
        let cell_start_in_target = 0;
        let target_comment_idx = 0;
        for (let idx = 0; idx < actual_cells.length; idx++) {
          if (actual_cells[idx].trim() !== new_cells[idx].trim()) {
            target_comment_idx = idx;
            break;
          }
        }
        for (let cell_idx = 0; cell_idx < actual_cells.length; cell_idx++) {
          const a_cell = actual_cells[cell_idx];
          const n_cell = new_cells[cell_idx];
          const a_clean = a_cell.trim();
          const n_clean = n_cell.trim();
          const actual_start = start_idx + cell_start_in_target + (a_clean ? a_cell.indexOf(a_clean) : 0);
          const should_attach_comment = edit.comment !== null && edit.comment !== void 0 && cell_idx === target_comment_idx;
          if (a_clean !== n_clean || should_attach_comment) {
            const cell_sub_edits = this._word_diff_sub_edits(
              a_clean,
              n_clean,
              actual_start,
              should_attach_comment ? edit.comment : null,
              true,
              active_mapper
            );
            for (const se of cell_sub_edits) {
              se._original_target_text = edit.target_text;
              se._split_group_id = start_idx;
              sub_edits2.push(se);
            }
          }
          cell_start_in_target += a_cell.length + 1;
        }
        for (const sub of sub_edits2) {
          out.push(sub);
        }
        return out;
      }
    }
    let has_markdown = false;
    if (edit.target_text && (edit.target_text.includes("**") || edit.target_text.includes("_"))) {
      has_markdown = true;
    }
    if (current_effective_new_text && (current_effective_new_text.includes("**") || current_effective_new_text.includes("_"))) {
      has_markdown = true;
    }
    let effective_op = "";
    let final_target = "";
    let final_new = "";
    let effective_start_idx = start_idx;
    if (current_effective_new_text.startsWith(actual_doc_text)) {
      effective_op = "INSERTION";
      final_new = current_effective_new_text.substring(actual_doc_text.length);
      effective_start_idx = start_idx + match_len;
    } else {
      const [prefix_len, suffix_len] = trim_common_context(
        actual_doc_text,
        current_effective_new_text
      );
      const t_end = actual_doc_text.length - suffix_len;
      const n_end = current_effective_new_text.length - suffix_len;
      final_target = actual_doc_text.substring(prefix_len, t_end);
      final_new = current_effective_new_text.substring(prefix_len, n_end);
      effective_start_idx = start_idx + prefix_len;
    }
    if (has_markdown) {
      if (!final_target && final_new) {
        effective_op = "INSERTION";
      } else if (final_target && !final_new) {
        effective_op = "DELETION";
      } else if (final_target && final_new) {
        effective_op = "MODIFICATION";
      } else {
        out.push({
          type: "modify",
          target_text: final_target,
          new_text: final_new,
          comment: edit.comment,
          _match_start_index: effective_start_idx,
          _internal_op: "COMMENT_ONLY",
          _active_mapper_ref: active_mapper
        });
        return out;
      }
      out.push({
        type: "modify",
        target_text: final_target,
        new_text: final_new,
        comment: edit.comment,
        _resolved_start_idx: effective_start_idx,
        _match_start_index: effective_start_idx,
        _internal_op: effective_op,
        _active_mapper_ref: active_mapper
      });
      return out;
    }
    const target_segs = actual_doc_text.split("\n\n");
    const new_segs = current_effective_new_text.split("\n\n");
    if (actual_doc_text.includes("\n\n") && target_segs.length === new_segs.length) {
      const split_sub_edits = [];
      let seg_offset = start_idx;
      let comment_assigned = false;
      for (let k = 0; k < target_segs.length; k++) {
        const t_seg = target_segs[k];
        const n_seg = new_segs[k];
        if (t_seg !== n_seg) {
          const seg_comment = edit.comment && !comment_assigned ? edit.comment : null;
          const seg_sub_edits = this._word_diff_sub_edits(
            t_seg,
            n_seg,
            seg_offset,
            seg_comment,
            false,
            active_mapper
          );
          if (seg_sub_edits.some((se) => se.comment !== null && se.comment !== void 0)) {
            comment_assigned = true;
          }
          for (const se of seg_sub_edits) {
            se._split_group_id = start_idx;
            split_sub_edits.push(se);
          }
        }
        seg_offset += t_seg.length + 2;
      }
      if (split_sub_edits.length > 0) {
        for (const sub of split_sub_edits) out.push(sub);
        return out;
      }
    }
    if (!final_target && final_new) {
      out.push({
        type: "modify",
        target_text: "",
        new_text: final_new,
        comment: edit.comment,
        _resolved_start_idx: effective_start_idx,
        _match_start_index: effective_start_idx,
        _internal_op: "INSERTION",
        _active_mapper_ref: active_mapper
      });
      return out;
    }
    const sub_edits = this._word_diff_sub_edits(
      actual_doc_text,
      current_effective_new_text,
      start_idx,
      edit.comment,
      false,
      active_mapper
    );
    for (const se of sub_edits) {
      se._split_group_id = start_idx;
      out.push(se);
    }
    return out;
  }
  /**
   * Split a <w:ins> so that everything up to and INCLUDING split_after stays in
   * a left <w:ins>, new_elem is placed between, and the remainder moves to a
   * right <w:ins> — all at the grandparent level. Used when revising another
   * author's pending insertion: the <w:del> stays nested in their <w:ins> while
   * our replacement <w:ins> lands as a sibling, so we never nest <w:ins> in
   * <w:ins>.
   */
  _insert_and_split_ins(parent_ins, anchor, new_elem, split_before = false) {
    const grandparent = parent_ins.parentNode;
    if (!grandparent) return;
    const left = parent_ins.cloneNode(false);
    const right = parent_ins.cloneNode(false);
    let toRight = false;
    for (const kid of Array.from(parent_ins.childNodes)) {
      parent_ins.removeChild(kid);
      if (split_before && kid === anchor) toRight = true;
      if (!toRight) {
        left.appendChild(kid);
        if (kid === anchor) toRight = true;
      } else {
        right.appendChild(kid);
      }
    }
    if (left.childNodes.length > 0) grandparent.insertBefore(left, parent_ins);
    grandparent.insertBefore(new_elem, parent_ins);
    if (right.childNodes.length > 0)
      grandparent.insertBefore(right, parent_ins);
    grandparent.removeChild(parent_ins);
  }
  _apply_comment_only(edit, active_mapper, start_idx, length, rebuild_map) {
    const target_runs = active_mapper.find_target_runs_by_index(
      start_idx,
      length,
      rebuild_map
    );
    if (target_runs.length === 0) return false;
    if (!edit.comment) return true;
    const first_el = target_runs[0]._element;
    const last_el = target_runs[target_runs.length - 1]._element;
    let start_p = first_el;
    while (start_p && start_p.tagName !== "w:p")
      start_p = start_p.parentNode;
    let end_p = last_el;
    while (end_p && end_p.tagName !== "w:p")
      end_p = end_p.parentNode;
    if (!start_p || !end_p) return false;
    const ascend_to_paragraph_child = (el, p) => {
      let cur = el;
      while (cur.parentNode && cur.parentNode !== p) {
        cur = cur.parentNode;
      }
      return cur;
    };
    const first_anchor = ascend_to_paragraph_child(first_el, start_p);
    const last_anchor = ascend_to_paragraph_child(last_el, end_p);
    if (start_p === end_p) {
      this._attach_comment(start_p, first_anchor, last_anchor, edit.comment);
    } else {
      this._attach_comment_spanning(
        start_p,
        first_anchor,
        end_p,
        last_anchor,
        edit.comment
      );
    }
    return true;
  }
  _apply_single_edit_indexed(edit, orig_new, rebuild_map) {
    let op = edit._internal_op;
    const active_mapper = edit._active_mapper_ref || this.mapper;
    const start_idx = edit._resolved_start_idx !== void 0 && edit._resolved_start_idx !== null ? edit._resolved_start_idx : edit._match_start_index || 0;
    const length = edit.target_text ? edit.target_text.length : 0;
    if (op === void 0 || op === null) {
      if (!edit.target_text && edit.new_text) {
        op = "INSERTION";
      } else if (edit.target_text && !edit.new_text) {
        op = "DELETION";
      } else {
        op = "MODIFICATION";
      }
    }
    const suppress_emphasis = this._edit_declares_emphasis(edit);
    let deferred_restyle_el = null;
    if (op === "STYLE_ONLY" || op === "STYLE_AND_TEXT") {
      const [anchor_run, anchor_para] = active_mapper.get_insertion_anchor(
        start_idx,
        rebuild_map
      );
      let target_para_el = null;
      if (anchor_para) {
        target_para_el = anchor_para._element;
      } else if (anchor_run) {
        let walker = anchor_run._element;
        while (walker && walker.tagName !== "w:p") {
          walker = walker.parentNode;
        }
        target_para_el = walker;
      }
      if (target_para_el && edit._new_style) {
        if (op === "STYLE_ONLY") {
          this._set_paragraph_style(
            target_para_el,
            edit._new_style,
            this._getNextId()
          );
        } else {
          deferred_restyle_el = target_para_el;
        }
      }
      if (op === "STYLE_ONLY") {
        if (edit.comment) {
          const target_runs2 = active_mapper.find_target_runs_by_index(
            start_idx,
            length,
            rebuild_map
          );
          if (target_runs2.length > 0) {
            const first_el = target_runs2[0]._element;
            const last_el = target_runs2[target_runs2.length - 1]._element;
            let start_p = first_el;
            while (start_p && start_p.tagName !== "w:p")
              start_p = start_p.parentNode;
            let end_p = last_el;
            while (end_p && end_p.tagName !== "w:p")
              end_p = end_p.parentNode;
            if (start_p && end_p) {
              const ascend_to_paragraph_child = (el, p) => {
                let cur = el;
                while (cur.parentNode && cur.parentNode !== p) {
                  cur = cur.parentNode;
                }
                return cur;
              };
              const first_anchor = ascend_to_paragraph_child(first_el, start_p);
              const last_anchor = ascend_to_paragraph_child(last_el, end_p);
              if (start_p === end_p) {
                this._attach_comment(
                  start_p,
                  first_anchor,
                  last_anchor,
                  edit.comment
                );
              } else {
                this._attach_comment_spanning(
                  start_p,
                  first_anchor,
                  end_p,
                  last_anchor,
                  edit.comment
                );
              }
            }
          }
        }
        return true;
      }
      if (edit.target_text && edit.new_text) {
        op = "MODIFICATION";
      } else if (!edit.target_text && edit.new_text) {
        op = "INSERTION";
      } else if (edit.target_text && !edit.new_text) {
        op = "DELETION";
      } else {
        op = "COMMENT_ONLY";
      }
    }
    const del_id = ["DELETION", "MODIFICATION"].includes(op) ? (edit._reserved_del_id ?? null) !== null ? String(edit._reserved_del_id) : this._getNextId() : null;
    const ins_id = ["INSERTION", "MODIFICATION"].includes(op) ? (edit._reserved_ins_id ?? null) !== null ? String(edit._reserved_ins_id) : this._getNextId() : null;
    if (deferred_restyle_el && edit._new_style) {
      this._set_paragraph_style(
        deferred_restyle_el,
        edit._new_style,
        ins_id ?? del_id ?? this._getNextId()
      );
    }
    if (op === "COMMENT_ONLY") {
      return this._apply_comment_only(edit, active_mapper, start_idx, length, rebuild_map);
    }
    if (op === "INSERTION") {
      let final_new_text = edit.new_text || "";
      let boundary_anchor = null;
      const boundary = typeof active_mapper.part_boundary_at === "function" ? active_mapper.part_boundary_at(start_idx) : null;
      const is_machine_pure_insertion = !edit.target_text && (edit._parent_edit_ref === void 0 || edit._parent_edit_ref === null);
      if (boundary !== null && is_machine_pure_insertion) {
        const [prev_i, next_i] = boundary;
        const prev_kind = active_mapper.part_kind_of(prev_i);
        const next_kind = active_mapper.part_kind_of(next_i);
        if (prev_kind === "body" && next_kind !== "body") {
          const real_before = active_mapper.spans.filter(
            (s) => s.run !== null && s.part_index === prev_i
          );
          if (real_before.length > 0) {
            boundary_anchor = real_before[real_before.length - 1];
          }
        }
      }
      let anchor_run;
      let anchor_para;
      if (boundary_anchor !== null) {
        anchor_run = boundary_anchor.run;
        anchor_para = boundary_anchor.paragraph;
        if (!final_new_text.startsWith("\n")) {
          final_new_text = "\n\n" + final_new_text;
        }
      } else if (edit._insert_host_el) {
        anchor_run = null;
        anchor_para = null;
      } else {
        [anchor_run, anchor_para] = active_mapper.get_insertion_anchor(
          start_idx,
          rebuild_map
        );
      }
      if (!anchor_run && !anchor_para && !edit._insert_host_el) return false;
      if (_RedlineEngine._introduces_table_row_text(
        active_mapper,
        start_idx,
        1,
        "",
        final_new_text
      )) {
        return false;
      }
      const _bug233_new = final_new_text;
      const _bug233_trailing_break = boundary_anchor === null && /\n\s*$/.test(_bug233_new);
      let _bug233_target_para = null;
      {
        const startingSpans = active_mapper.spans.filter(
          (s) => s.paragraph !== null && s.start === start_idx
        );
        if (startingSpans.length > 0 && startingSpans[0].paragraph) {
          _bug233_target_para = startingSpans[0].paragraph._element;
        }
      }
      if (_bug233_trailing_break && _bug233_target_para && _bug233_target_para.parentNode) {
        const body = _bug233_target_para.parentNode;
        const xmlDoc = this.doc.part._element.ownerDocument;
        const lines = _bug233_new.split(/[\r\n]+/).filter((l) => l !== "");
        let firstNew = null;
        let lastNew = null;
        let lastIns = null;
        for (const raw_line of lines) {
          const [clean_text, style_name] = this._parse_markdown_style(raw_line);
          const new_p = xmlDoc.createElement("w:p");
          if (style_name) {
            this._set_paragraph_style(new_p, style_name);
          } else {
            const existing_pPr = findChild(_bug233_target_para, "w:pPr");
            if (existing_pPr) {
              new_p.appendChild(
                this._clone_pPr_scrubbing_headings(
                  existing_pPr,
                  _bug233_target_para
                )
              );
            }
          }
          let pPr = findChild(new_p, "w:pPr");
          if (!pPr) {
            pPr = xmlDoc.createElement("w:pPr");
            new_p.insertBefore(pPr, new_p.firstChild);
          }
          let rPr = findChild(pPr, "w:rPr");
          if (!rPr) {
            rPr = xmlDoc.createElement("w:rPr");
            pPr.appendChild(rPr);
          }
          rPr.insertBefore(
            this._create_track_change_tag("w:ins", "", ins_id),
            rPr.firstChild
          );
          const content_ins = this._build_tracked_ins_for_line(
            clean_text,
            anchor_run,
            ins_id,
            xmlDoc,
            suppress_emphasis
          );
          if (content_ins) new_p.appendChild(content_ins);
          body.insertBefore(new_p, _bug233_target_para);
          if (!firstNew) firstNew = new_p;
          lastNew = new_p;
          lastIns = content_ins;
        }
        if (firstNew) {
          if (edit.comment && lastNew && lastIns) {
            const ascend = (el, p) => {
              let cur = el;
              while (cur.parentNode && cur.parentNode !== p)
                cur = cur.parentNode;
              return cur;
            };
            const startIns = findAllDescendants(firstNew, "w:ins")[0] || firstNew;
            this._attach_comment_spanning(
              firstNew,
              ascend(startIns, firstNew),
              lastNew,
              ascend(lastIns, lastNew),
              edit.comment
            );
          }
          return true;
        }
      }
      let effective_suppress_emphasis = suppress_emphasis;
      if (start_idx > 0 && anchor_run && active_mapper.spans.some(
        (s) => s.end === start_idx && s.run === null && (s.text.includes("*") || s.text.includes("_"))
      )) {
        effective_suppress_emphasis = true;
      }
      const result = this._track_insert_multiline(
        final_new_text,
        anchor_run,
        anchor_para,
        ins_id,
        null,
        effective_suppress_emphasis,
        // Insertions that attach BEFORE the anchor: the suffix relocation must
        // know, because everything it precedes belongs in the LAST inserted
        // paragraph. Two shapes reach here:
        //   - start_idx === 0: get_insertion_anchor(0) resolves to the
        //     document's FIRST run, which the insertion precedes (see
        //     before_anchor below).
        //   - no anchor RUN, only an anchor PARAGRAPH: nothing inside that
        //     paragraph precedes the insertion point, so it lands at paragraph
        //     START (the anchor_para branch below) and the paragraph's existing
        //     content is the suffix. Keying this on start_idx === 0 alone left
        //     the host text welded onto the first inserted line for every
        //     paragraph but the document's first. Mirrors the Python engine,
        //     which keys on the anchor kind (engine.py `insert_before`).
        start_idx === 0 || anchor_run === null && anchor_para !== null
      );
      if (!result.first_node) return false;
      const is_inline_first = result.first_node.tagName === "w:ins";
      if (is_inline_first) {
        if (edit._insert_host_el) {
          edit._insert_host_el.appendChild(result.first_node);
        } else if (anchor_run) {
          let anchor_el = anchor_run._element;
          let anchor_parent = anchor_el.parentNode;
          if (anchor_parent && anchor_parent.tagName === "w:del") {
            anchor_el = anchor_parent;
            anchor_parent = anchor_el.parentNode;
          }
          const before_anchor = start_idx === 0;
          if (anchor_parent && anchor_parent.tagName === "w:ins") {
            this._insert_and_split_ins(
              anchor_parent,
              anchor_el,
              result.first_node,
              before_anchor
            );
          } else if (before_anchor && anchor_parent) {
            anchor_parent.insertBefore(result.first_node, anchor_el);
          } else {
            insertAfter(result.first_node, anchor_el);
          }
        } else if (anchor_para) {
          const para_el = anchor_para._element;
          let ref = para_el.firstChild;
          while (ref && ref.tagName === "w:pPr") {
            ref = ref.nextSibling;
          }
          para_el.insertBefore(result.first_node, ref);
        }
      }
      if (edit.comment) {
        const ascend_to_paragraph_child = (el, p) => {
          let cur = el;
          while (cur.parentNode && cur.parentNode !== p) {
            cur = cur.parentNode;
          }
          return cur;
        };
        if (result.last_p && result.last_ins) {
          let start_p = result.first_node;
          while (start_p && start_p.tagName !== "w:p")
            start_p = start_p.parentNode;
          if (start_p) {
            let first_anchor_target = result.first_node;
            if (result.first_node.tagName === "w:p") {
              first_anchor_target = findAllDescendants(result.first_node, "w:ins")[0] || result.first_node;
            }
            const start_anchor = ascend_to_paragraph_child(
              first_anchor_target,
              start_p
            );
            const end_anchor = ascend_to_paragraph_child(
              result.last_ins,
              result.last_p
            );
            this._attach_comment_spanning(
              start_p,
              start_anchor,
              result.last_p,
              end_anchor,
              edit.comment
            );
          }
        } else {
          let host_p = result.first_node;
          while (host_p && host_p.tagName !== "w:p")
            host_p = host_p.parentNode;
          if (host_p) {
            let first_anchor_target = result.first_node;
            if (result.first_node.tagName === "w:p") {
              first_anchor_target = findAllDescendants(result.first_node, "w:ins")[0] || result.first_node;
            }
            const anchor = ascend_to_paragraph_child(
              first_anchor_target,
              host_p
            );
            this._attach_comment(host_p, anchor, anchor, edit.comment);
          }
        }
      }
      return true;
    }
    if ((op === "DELETION" || op === "MODIFICATION") && length && active_mapper.part_ranges.filter((r) => r[1] > r[0]).length > 1) {
      const crossed_parts = /* @__PURE__ */ new Set();
      for (const s of active_mapper.spans) {
        if (s.run !== null && s.end > start_idx && s.start < start_idx + length) {
          crossed_parts.add(s.part_index);
        }
      }
      if (crossed_parts.size > 1) {
        console.error(
          `Refusing edit that spans OPC part boundary (start=${start_idx}, parts=${Array.from(crossed_parts).sort().join(",")})`
        );
        return false;
      }
    }
    if ((op === "DELETION" || op === "MODIFICATION") && length) {
      const blocked = this._apply_gate_refusal(
        active_mapper,
        start_idx,
        length,
        edit._parent_edit_ref?.type === "set_field"
      );
      if (blocked) {
        console.error(
          `Refusing edit inside a gated content control (start=${start_idx}, reason=${blocked})`
        );
        if (!edit._error_msg) edit._error_msg = blocked;
        return false;
      }
    }
    const target_runs = active_mapper.find_target_runs_by_index(
      start_idx,
      length,
      rebuild_map
    );
    const virtual_spans = active_mapper.get_virtual_spans_in_range(
      start_idx,
      length
    );
    if (target_runs.length === 0 && virtual_spans.length === 0) return false;
    const affected_ps = /* @__PURE__ */ new Set();
    for (const run of target_runs) {
      let p = run._element.parentNode;
      while (p && p.tagName !== "w:p") p = p.parentNode;
      if (p) affected_ps.add(p);
    }
    let first_del = null;
    let last_del = null;
    for (const run of target_runs) {
      const can_append = last_del !== null && run._element.previousSibling === last_del;
      const del_tag = can_append ? last_del : this._create_track_change_tag("w:del", "", first_del === null ? del_id : null);
      const new_run = run._element.cloneNode(true);
      const tNodes = Array.from(new_run.getElementsByTagName("w:t"));
      tNodes.forEach((t) => {
        const delText = new_run.ownerDocument.createElement("w:delText");
        delText.textContent = t.textContent;
        if (t.hasAttribute("xml:space"))
          delText.setAttribute("xml:space", "preserve");
        new_run.replaceChild(delText, t);
      });
      del_tag.appendChild(new_run);
      if (can_append) {
        run._element.parentNode?.removeChild(run._element);
      } else {
        run._element.parentNode?.replaceChild(del_tag, run._element);
      }
      if (first_del === null) first_del = del_tag;
      last_del = del_tag;
    }
    let ins_elem = null;
    let mod_last_p = null;
    let mod_last_ins = null;
    if (op === "MODIFICATION" && edit.new_text && last_del) {
      let mod_anchor_para_el = last_del;
      while (mod_anchor_para_el && mod_anchor_para_el.tagName !== "w:p") {
        mod_anchor_para_el = mod_anchor_para_el.parentNode;
      }
      const mod_anchor_para = mod_anchor_para_el ? new Paragraph(mod_anchor_para_el, null) : null;
      const style_source_run = target_runs.length > 0 ? target_runs[target_runs.length - 1] : null;
      const result = this._track_insert_multiline(
        edit.new_text,
        style_source_run,
        mod_anchor_para,
        ins_id,
        // The insertion physically follows the deletion block; the style
        // run was detached when the deletion cloned it into <w:del>.
        last_del,
        suppress_emphasis
      );
      if (result.first_node) {
        const is_inline_first = result.first_node.tagName === "w:ins";
        if (is_inline_first) {
          const del_parent = last_del.parentNode;
          if (del_parent && del_parent.tagName === "w:ins") {
            this._insert_and_split_ins(
              del_parent,
              last_del,
              result.first_node
            );
          } else {
            insertAfter(result.first_node, last_del);
          }
          ins_elem = result.first_node;
        } else {
          ins_elem = result.last_ins;
        }
        mod_last_p = result.last_p;
        mod_last_ins = result.last_ins;
      }
    }
    if (op === "DELETION" || op === "MODIFICATION") {
      if (op === "MODIFICATION" && target_runs.length === 0 && virtual_spans.length > 0 && edit.new_text) {
        const first_span = virtual_spans[0];
        if (first_span.paragraph) {
          const p1_el = first_span.paragraph._element;
          const last_runs = findAllDescendants(p1_el, "w:r");
          const anchor = last_runs.length > 0 ? new Run(last_runs[last_runs.length - 1], first_span.paragraph) : null;
          const result = this._track_insert_multiline(
            edit.new_text,
            anchor,
            first_span.paragraph,
            ins_id,
            null,
            suppress_emphasis
          );
          if (result.first_node) {
            p1_el.appendChild(result.first_node);
          }
        }
      }
      for (const span of [...virtual_spans].reverse()) {
        if (span.paragraph) {
          const p1_element = span.paragraph._element;
          let p2_element = getNextElement(p1_element);
          while (p2_element && p2_element.tagName !== "w:p") {
            p2_element = getNextElement(p2_element);
          }
          if (p2_element && p2_element.tagName === "w:p") {
            const p1_fully_deleted = !this._paragraph_has_visible_content(p1_element);
            const p2_fully_deleted = !this._paragraph_has_visible_content(p2_element);
            const is_pure_deletion = op === "DELETION" || !edit.new_text;
            if (is_pure_deletion && p1_fully_deleted) {
              let pPr2 = findChild(p1_element, "w:pPr");
              if (!pPr2) {
                pPr2 = p1_element.ownerDocument.createElement("w:pPr");
                p1_element.insertBefore(
                  pPr2,
                  p1_element.firstChild
                );
              }
              let rPr2 = findChild(pPr2, "w:rPr");
              if (!rPr2) {
                rPr2 = p1_element.ownerDocument.createElement("w:rPr");
                pPr2.appendChild(rPr2);
              }
              if (!findChild(rPr2, "w:del")) {
                const del_mark = this._create_track_change_tag("w:del", "", del_id);
                const ins_existing = findChild(rPr2, "w:ins");
                if (ins_existing) {
                  rPr2.insertBefore(del_mark, ins_existing.nextSibling);
                } else {
                  rPr2.insertBefore(del_mark, rPr2.firstChild);
                }
              }
              continue;
            }
            if (is_pure_deletion && !p1_fully_deleted && p2_fully_deleted) {
              continue;
            }
            let pPr = findChild(p1_element, "w:pPr");
            if (p1_fully_deleted) {
              const p2_pPr = findChild(p2_element, "w:pPr");
              const adopted = p2_pPr ? p2_pPr.cloneNode(true) : p1_element.ownerDocument.createElement("w:pPr");
              if (pPr) {
                const sect = findChild(pPr, "w:sectPr");
                if (sect && !findChild(adopted, "w:sectPr")) {
                  adopted.appendChild(sect.cloneNode(true));
                }
                p1_element.removeChild(pPr);
              }
              p1_element.insertBefore(
                adopted,
                p1_element.firstChild
              );
              pPr = adopted;
            }
            if (!pPr) {
              pPr = p1_element.ownerDocument.createElement("w:pPr");
              p1_element.insertBefore(
                pPr,
                p1_element.firstChild
              );
            }
            let rPr = findChild(pPr, "w:rPr");
            if (!rPr) {
              rPr = p1_element.ownerDocument.createElement("w:rPr");
              pPr.appendChild(rPr);
            }
            if (!findChild(rPr, "w:del")) {
              const del_mark = this._create_track_change_tag("w:del", "", del_id);
              const ins_existing = findChild(rPr, "w:ins");
              if (ins_existing) {
                rPr.insertBefore(del_mark, ins_existing.nextSibling);
              } else {
                rPr.insertBefore(del_mark, rPr.firstChild);
              }
            }
            const children = Array.from(p2_element.childNodes);
            for (const child of children) {
              if (child.nodeType === 1 && child.tagName === "w:pPr") {
                continue;
              }
              p1_element.appendChild(child);
            }
            if (p2_element.parentNode) {
              p2_element.parentNode.removeChild(p2_element);
            }
          }
        }
      }
    }
    if (edit.comment && first_del !== null) {
      let end_anchor_el;
      let end_p;
      if (mod_last_p && mod_last_ins) {
        end_anchor_el = mod_last_ins;
        end_p = mod_last_p;
      } else {
        const final_anchor = ins_elem !== null ? ins_elem : last_del;
        end_anchor_el = final_anchor;
        end_p = final_anchor;
        while (end_p && end_p.tagName !== "w:p")
          end_p = end_p.parentNode;
      }
      let start_p = first_del;
      while (start_p && start_p.tagName !== "w:p")
        start_p = start_p.parentNode;
      if (!start_p || !end_p) return true;
      const ascend_to_paragraph_child = (el, p) => {
        let cur = el;
        while (cur.parentNode && cur.parentNode !== p) {
          cur = cur.parentNode;
        }
        return cur;
      };
      const start_anchor = ascend_to_paragraph_child(first_del, start_p);
      const end_anchor = ascend_to_paragraph_child(end_anchor_el, end_p);
      if (start_p === end_p) {
        this._attach_comment(start_p, start_anchor, end_anchor, edit.comment);
      } else {
        this._attach_comment_spanning(
          start_p,
          start_anchor,
          end_p,
          end_anchor,
          edit.comment
        );
      }
    }
    for (const p_elem of affected_ps) {
      const has_visible = this._paragraph_has_visible_content(p_elem);
      if (!has_visible) {
        let pPr = findChild(p_elem, "w:pPr");
        if (!pPr) {
          pPr = p_elem.ownerDocument.createElement("w:pPr");
          p_elem.insertBefore(pPr, p_elem.firstChild);
        }
        let rPr = findChild(pPr, "w:rPr");
        if (!rPr) {
          rPr = p_elem.ownerDocument.createElement("w:rPr");
          pPr.appendChild(rPr);
        }
        if (!findChild(rPr, "w:del")) {
          const del_mark = this._create_track_change_tag("w:del", "", del_id);
          const ins_existing = findChild(rPr, "w:ins");
          if (ins_existing) {
            rPr.insertBefore(del_mark, ins_existing.nextSibling);
          } else {
            rPr.insertBefore(del_mark, rPr.firstChild);
          }
        }
      }
    }
    return true;
  }
};
var TBL_PR_ORDER = [
  "w:tblStyle",
  "w:tblpPr",
  "w:tblOverlap",
  "w:bidiVisual",
  "w:tblStyleRowBandSize",
  "w:tblStyleColBandSize",
  "w:tblW",
  "w:jc",
  "w:tblCellSpacing",
  "w:tblInd",
  "w:tblBorders",
  "w:shd",
  "w:tblLayout",
  "w:tblCellMar",
  "w:tblLook",
  "w:tblCaption",
  "w:tblDescription",
  "w:tblPrChange"
];
var P_PR_ORDER = [
  "w:pStyle",
  "w:keepNext",
  "w:keepLines",
  "w:pageBreakBefore",
  "w:framePr",
  "w:widowControl",
  "w:numPr",
  "w:suppressLineNumbers",
  "w:pBdr",
  "w:shd",
  "w:tabs",
  "w:suppressAutoHyphens",
  "w:kinsoku",
  "w:wordWrap",
  "w:overflowPunct",
  "w:topLinePunct",
  "w:autoSpaceDE",
  "w:autoSpaceDN",
  "w:bidi",
  "w:adjustRightInd",
  "w:snapToGrid",
  "w:spacing",
  "w:ind",
  "w:contextualSpacing",
  "w:mirrorIndents",
  "w:suppressOverlap",
  "w:jc",
  "w:textDirection",
  "w:textAlignment",
  "w:textboxTightWrap",
  "w:outlineLvl",
  "w:divId",
  "w:cnfStyle",
  "w:rPr",
  "w:sectPr",
  "w:pPrChange"
];
var R_PR_ORDER = [
  "w:ins",
  "w:del",
  "w:moveFrom",
  "w:moveTo",
  "w:rStyle",
  "w:rFonts",
  "w:b",
  "w:bCs",
  "w:i",
  "w:iCs",
  "w:caps",
  "w:smallCaps",
  "w:strike",
  "w:dstrike",
  "w:outline",
  "w:shadow",
  "w:emboss",
  "w:imprint",
  "w:noProof",
  "w:snapToGrid",
  "w:vanish",
  "w:webHidden",
  "w:color",
  "w:spacing",
  "w:w",
  "w:kern",
  "w:position",
  "w:sz",
  "w:szCs",
  "w:highlight",
  "w:u",
  "w:effect",
  "w:bdr",
  "w:shd",
  "w:fitText",
  "w:vertAlign",
  "w:rtl",
  "w:cs",
  "w:em",
  "w:lang",
  "w:eastAsianLayout",
  "w:specVanish",
  "w:oMath",
  "w:rPrChange"
];
var ORDERS = [
  ["w:tblPr", new Map(TBL_PR_ORDER.map((t, i2) => [t, i2]))],
  ["w:pPr", new Map(P_PR_ORDER.map((t, i2) => [t, i2]))],
  ["w:rPr", new Map(R_PR_ORDER.map((t, i2) => [t, i2]))]
];
function identifyEngine() {
  return "adeu-core-node";
}

// server.mjs
var PORT = Number(process.env.PORT || 8099);
var MAX_BODY_BYTES = Number(process.env.MAX_BODY_BYTES || 50 * 1024 * 1024);
process.on("unhandledRejection", (reason) => {
  console.error("[adeu-sidecar] unhandledRejection:", reason);
});
process.on("uncaughtException", (err2) => {
  console.error("[adeu-sidecar] uncaughtException:", err2);
});
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let settled = false;
    const done = (fn, val2) => {
      if (settled) return;
      settled = true;
      fn(val2);
    };
    req.on("data", (chunk) => {
      if (settled) return;
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        done(reject, Object.assign(new Error("request body too large"), { status: 413 }));
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => done(resolve, Buffer.concat(chunks)));
    req.on(
      "aborted",
      () => done(reject, Object.assign(new Error("request aborted"), { status: 400 }))
    );
    req.on("error", (err2) => done(reject, err2));
    req.on("close", () => {
      if (!req.complete) {
        done(reject, Object.assign(new Error("request closed prematurely"), { status: 400 }));
      }
    });
  });
}
function safeStringify(payload) {
  try {
    return JSON.stringify(payload);
  } catch (err2) {
    return JSON.stringify({
      error: "failed to serialize response",
      detail: err2?.message || String(err2)
    });
  }
}
function sendJSON(res, status, payload) {
  if (!res || res.writableEnded || res.destroyed) {
    return;
  }
  const body = safeStringify(payload);
  try {
    if (!res.headersSent) {
      res.writeHead(status, {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(body)
      });
    }
    res.end(body);
  } catch (err2) {
    console.error("[adeu-sidecar] sendJSON error:", err2);
  }
}
var server = http.createServer(async (req, res) => {
  req.on("error", (err2) => {
    console.error("[adeu-sidecar] request error:", err2);
  });
  res.on("error", (err2) => {
    console.error("[adeu-sidecar] response error:", err2);
  });
  try {
    let url;
    try {
      url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    } catch {
      return sendJSON(res, 400, { error: "invalid request URL" });
    }
    if (req.method === "GET" && url.pathname === "/health") {
      return sendJSON(res, 200, { status: "ok", engine: identifyEngine() });
    }
    if (req.method === "POST" && url.pathname === "/extract") {
      const buf = await readBody(req);
      if (!buf.length) {
        return sendJSON(res, 400, { error: "empty docx body" });
      }
      const cleanView = url.searchParams.get("clean") === "true";
      const includeAppendix = url.searchParams.get("appendix") !== "false";
      const resolveNumbering = url.searchParams.get("resolve_numbering") !== "false";
      const markdown = await extractTextFromBuffer(
        buf,
        cleanView,
        includeAppendix,
        resolveNumbering
      );
      return sendJSON(res, 200, { markdown });
    }
    if (req.method === "POST" && url.pathname === "/apply") {
      const raw = await readBody(req);
      let payload;
      try {
        payload = JSON.parse(raw.toString("utf8"));
      } catch {
        return sendJSON(res, 400, { error: "invalid JSON body" });
      }
      if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        return sendJSON(res, 400, { error: "request body must be a JSON object" });
      }
      const docx_base64 = payload.docx_base64;
      const changes = payload.changes == null ? [] : payload.changes;
      const author = typeof payload.author === "string" && payload.author.trim() !== "" ? payload.author : "Adeu AI";
      const accept_all = Boolean(payload.accept_all);
      const partial = payload.partial === void 0 ? true : Boolean(payload.partial);
      if (typeof docx_base64 !== "string" || docx_base64.length === 0) {
        return sendJSON(res, 400, { error: "docx_base64 is required" });
      }
      if (!Array.isArray(changes)) {
        return sendJSON(res, 400, { error: "changes must be an array" });
      }
      for (let i2 = 0; i2 < changes.length; i2++) {
        const ch = changes[i2];
        if (!ch || typeof ch !== "object" || Array.isArray(ch)) {
          return sendJSON(res, 400, { error: `changes[${i2}] must be an object` });
        }
      }
      const docxBuf = Buffer.from(docx_base64, "base64");
      if (!docxBuf.length) {
        return sendJSON(res, 400, { error: "docx_base64 decoded to empty buffer" });
      }
      const doc = await DocumentObject.load(docxBuf);
      const engine = new RedlineEngine(doc, author);
      let report;
      try {
        report = engine.process_batch(changes, void 0, partial);
      } catch (err2) {
        if (err2 instanceof BatchValidationError) {
          return sendJSON(res, 422, {
            error: "batch validation failed",
            errors: err2.errors,
            failed: err2.failed
          });
        }
        throw err2;
      }
      if (accept_all) {
        engine.accept_all_revisions(false);
      }
      const outBuf = await doc.save();
      return sendJSON(res, 200, {
        docx_base64: outBuf.toString("base64"),
        report,
        skipped: engine.skipped_details || []
      });
    }
    return sendJSON(res, 404, { error: "not found" });
  } catch (err2) {
    const status = Number.isInteger(err2?.status) && err2.status >= 400 && err2.status < 600 ? err2.status : 500;
    console.error("[adeu-sidecar] error:", err2);
    return sendJSON(res, status, { error: err2?.message || "internal error" });
  }
});
server.requestTimeout = 12e4;
server.headersTimeout = 3e4;
server.keepAliveTimeout = 65e3;
server.on("clientError", (_err, socket) => {
  if (socket && socket.writable) {
    socket.end("HTTP/1.1 400 Bad Request\r\n\r\n");
  } else if (socket) {
    socket.destroy();
  }
});
server.on("error", (err2) => {
  console.error("[adeu-sidecar] server error:", err2);
  process.exit(1);
});
for (const sig of ["SIGTERM", "SIGINT"]) {
  process.on(sig, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3e3).unref();
  });
}
server.listen(PORT, "127.0.0.1", () => {
  console.log(`[adeu-sidecar] listening on http://127.0.0.1:${PORT} (${identifyEngine()})`);
});
