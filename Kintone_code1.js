
(function () {
  "use strict";

  // ==================================================
  // ① 基本設定
  // ==================================================

  // 照合対象の項目名
  var fieldTypes = [
    "商品コード",
    "賞味期限",
    "ロット記号",
    "個数",
    //"受注数量",  //表示・照合を行わなくったため、一旦無効化
    "送り状番号"
  ];

  // 各項目の組み合わせ数
  var fieldCount = 8;

  // ルックアップフィールドのフィールドコード
  var lookupTriggerField = "伝票番号照合";

  // 照合エラー表示フィールドのフィールドコード
  var errorFieldCode = "照合エラー表示";

  // 伝票番号の照合対象
  var slipNumberPair = {
    input: "伝票番号_送り状印字_入力",
    check: "伝票番号照合"
  };

  // 条件付き必須チェックの設定
  var requiredFieldCondition = {
    conditionField: "チェック担当者",
    conditionValue: "その他",
    requiredField: "チェック担当者_その他"
  };


  // ==================================================
  // ② 照合するフィールドの組み合わせを作成
  // ==================================================

  var fieldPairs = [];

  fieldTypes.forEach(function (fieldType) {

    for (var i = 1; i <= fieldCount; i++) {

      fieldPairs.push({
        input: fieldType + i,
        check: fieldType + "照合" + i
      });

    }

  });


  // ==================================================
  // ③ 不一致フィールドを格納する配列
  // ==================================================

  var mismatchFields = [];


  // ==================================================
  // ④ 値を取得して前後の空白を除去する関数
  // ==================================================

  function normalizeValue(value) {
    return String(value ?? "").trim();
  }


  // ==================================================
  // ⑤ レコード全体を照合する関数
  // ==================================================

  function collectMismatches(record) {

    var mismatches = [];

    // ----------------------------------------------
    // 既存の48組を照合
    // ----------------------------------------------

    fieldPairs.forEach(function (pair) {

      var inputValue = normalizeValue(
        record[pair.input].value
      );

      var checkValue = normalizeValue(
        record[pair.check].value
      );

      // 入力欄・照合欄の両方が空欄なら対象外
      if (inputValue === "" && checkValue === "") {
        return;
      }

      // 入力欄と照合欄が異なる場合
      if (inputValue !== checkValue) {
        mismatches.push(pair.input);
      }

    });


    // ----------------------------------------------
    // 伝票番号を照合
    // ----------------------------------------------

    var slipInputValue = normalizeValue(
      record[slipNumberPair.input].value
    );

    var slipCheckValue = normalizeValue(
      record[slipNumberPair.check].value
    );

    // 入力欄と照合欄が異なる場合
    if (slipInputValue !== slipCheckValue) {
      mismatches.push(slipNumberPair.input);
    }


    // ----------------------------------------------
    // チェック担当者の条件付き必須チェック
    // ----------------------------------------------

    var conditionValue = normalizeValue(
      record[requiredFieldCondition.conditionField].value
    );

    var requiredValue = normalizeValue(
      record[requiredFieldCondition.requiredField].value
    );

    // チェック担当者が「その他」で、
    // その他入力欄が空欄の場合
    if (
      conditionValue === requiredFieldCondition.conditionValue &&
      requiredValue === ""
    ) {
      mismatches.push(requiredFieldCondition.requiredField);
    }


    return mismatches;

  }


  // ==================================================
  // ⑥ 入力欄の背景色を更新する関数
  // ==================================================

  function updateFieldAppearance(event, pair) {

    var inputValue = normalizeValue(
      event.record[pair.input].value
    );

    var checkValue = normalizeValue(
      event.record[pair.check].value
    );

    // 対象フィールドを取得
    var field = event.container.querySelector(
      '[field-id="' + pair.input + '"]'
    );

    // inputまたはtextareaを取得
    var input = field
      ? field.querySelector("input, textarea")
      : null;

    if (!input) {
      return;
    }

    // 入力欄と照合欄が一致している場合
    if (inputValue === checkValue) {

      // 背景色を元に戻す
      input.style.removeProperty("background-color");

    } else {

      // 不一致の場合は赤色にする
      input.style.setProperty(
        "background-color",
        "#ffcccc",
        "important"
      );

    }

  }

  // ==================================================
  // ⑥-1 不一致の場合に入力欄を空欄にする関数
  // ==================================================

  function clearMismatchInput(event, pair) {

    var inputValue = normalizeValue(
      event.record[pair.input].value
    );

    var checkValue = normalizeValue(
      event.record[pair.check].value
    );

    // 一致している場合
    if (inputValue === checkValue) {
      return false;
    }

    // レコード側の値を空欄にする
    event.record[pair.input].value = "";

    // 画面上の入力欄を取得
    var field = event.container.querySelector(
      '[field-id="' + pair.input + '"]'
    );

    var input = field
      ? field.querySelector("input, textarea")
      : null;

    // 画面上の値も空欄にする
    if (input) {
      input.value = "";
    }

    // 不一致だったことを返す
    return true;

  }
  
  // ==================================================
  // ⑥-2 チェック担当者の背景色を更新する関数
  // ==================================================
  
  function update担当者Appearance(event) {
  
    var value = normalizeValue(
      event.record["チェック担当者"].value
    );
  
    // 対象フィールドを取得
    var field = event.container.querySelector(
      '[field-id="チェック担当者"]'
    );
  
    // ドロップダウンを取得
    var select = field
      ? field.querySelector("select")
      : null;
  
    if (!select) {
      return;
    }
  
    // 空欄の場合
    if (value === "") {
  
      select.style.setProperty(
        "background-color",
        "#ffcccc",
        "important"
      );
  
    } else {
  
      // 選択されている場合は背景色を戻す
      select.style.removeProperty("background-color");
  
    }
  
  }
  
    

  // ==================================================
  // ⑦ 条件付き必須フィールドの背景色を更新する関数
  // ==================================================

  function updateRequiredFieldAppearance(event) {

    var conditionValue = normalizeValue(
      event.record[requiredFieldCondition.conditionField].value
    );

    var requiredValue = normalizeValue(
      event.record[requiredFieldCondition.requiredField].value
    );

    // 対象フィールドを取得
    var field = event.container.querySelector(
      '[field-id="' + requiredFieldCondition.requiredField + '"]'
    );

    // inputまたはtextareaを取得
    var input = field
      ? field.querySelector("input, textarea")
      : null;

    if (!input) {
      return;
    }

    // 「その他」以外、または必須入力欄に値がある場合
    if (
      conditionValue !== requiredFieldCondition.conditionValue ||
      requiredValue !== ""
    ) {

      // 背景色を元に戻す
      input.style.removeProperty("background-color");

    } else {

      // 必須入力欄が空欄の場合は赤色
      input.style.setProperty(
        "background-color",
        "#ffcccc",
        "important"
      );

    }

  }


  // ==================================================
  // ⑧ 自動フォーカス対象のフィールドを取得する関数
  // ==================================================

  function collectFocusTargets(record) {

    var targets = [];

    // ----------------------------------------------
    // 第1グループ
    // 商品コード・賞味期限・ロット記号・個数
    // ----------------------------------------------

    var focusFieldTypes = fieldTypes.filter(function (fieldType) {
      return fieldType !== "送り状番号";
    });

    // 組番号を優先して照合対象を取得
    for (var i = 1; i <= fieldCount; i++) {

      focusFieldTypes.forEach(function (fieldType) {

        var inputField = fieldType + i;
        var checkField = fieldType + "照合" + i;

        var inputValue = normalizeValue(
          record[inputField].value
        );

        var checkValue = normalizeValue(
          record[checkField].value
        );

        // 不一致の場合はフォーカス対象に追加
        if (inputValue !== checkValue) {
          targets.push(inputField);
        }

      });

    }


    // ----------------------------------------------
    // 第2グループ
    // 送り状番号1～8
    // ----------------------------------------------

    for (var j = 1; j <= fieldCount; j++) {

      var inputField = "送り状番号" + j;
      var checkField = "送り状番号照合" + j;

      var inputValue = normalizeValue(
        record[inputField].value
      );

      var checkValue = normalizeValue(
        record[checkField].value
      );

      // 不一致の場合はフォーカス対象に追加
      if (inputValue !== checkValue) {
        targets.push(inputField);
      }

    }


    // ----------------------------------------------
    // チェック担当者
    // ----------------------------------------------

    var personValue = normalizeValue(
      record["チェック担当者"].value
    );

    if (personValue === "") {
      targets.push("チェック担当者");
    }


    // ----------------------------------------------
    // チェック担当者_その他
    // ----------------------------------------------

    var conditionValue = normalizeValue(
      record[requiredFieldCondition.conditionField].value
    );

    var requiredValue = normalizeValue(
      record[requiredFieldCondition.requiredField].value
    );

    if (
      conditionValue === requiredFieldCondition.conditionValue &&
      requiredValue === ""
    ) {
      targets.push(requiredFieldCondition.requiredField);
    }


    return targets;

  }

  // ==================================================
  // ⑧-2 指定したフィールドにフォーカスする関数
  // ==================================================

  function focusField(event, fieldCode) {

    // 対象フィールドを取得
    var field = event.container.querySelector(
      '[field-id="' + fieldCode + '"]'
    );

    // input・textarea・selectを取得
    var input = field
      ? field.querySelector("input, textarea, select")
      : null;

    if (!input) {
      return;
    }

    // 対象フィールドにフォーカス
    input.focus();

  }


  // ==================================================
  // ⑧-3 次の不一致フィールドにフォーカスする関数
  // ==================================================

  function moveToNextMismatch(event, changedFieldCode) {

    // 現在の不一致フィールドを取得
    var targets = collectFocusTargets(event.record);

    // 変更したフィールドがまだ不一致の場合
    if (targets.indexOf(changedFieldCode) !== -1) {

      // 現在のフィールドにとどまる
      return;

    }

    // 不一致フィールドが残っている場合
    if (targets.length > 0) {

      // 最初の不一致フィールドにフォーカス
      focusField(event, targets[0]);

    }

  }


  // ==================================================
  // ⑧ エラー表示用の文章を作成する関数
  // ==================================================

  function createErrorMessage(mismatches) {

    if (mismatches.length === 0) {
      return "";
    }

    return (
      "以下の項目が照合結果と一致していません。\n" +
      mismatches.map(function (field) {
        return "・" + field;
      }).join("\n")
    );

  }


  // ==================================================
  // ⑨ 照合結果を画面に反映する関数
  // ==================================================

  function updateComparison(event) {

    // 全照合対象を確認
    mismatchFields = collectMismatches(event.record);

    // 既存の48組の背景色を更新
    fieldPairs.forEach(function (pair) {
      updateFieldAppearance(event, pair);
    });

    // 伝票番号の背景色を更新
    updateFieldAppearance(event, slipNumberPair);

    // 条件付き必須フィールドの背景色を更新
    updateRequiredFieldAppearance(event);

    // エラー表示フィールドを更新
    event.record[errorFieldCode].value =
      createErrorMessage(mismatchFields);

    // チェック担当者の背景色を更新
    update担当者Appearance(event);

  }


  // ==================================================
  // ⑩ 既存の入力欄の変更イベント
  // ==================================================

  fieldPairs.forEach(function (pair) {

    bst.event.on(
      "bst.change." + pair.input,
      function (event) {

        // 照合結果を画面に反映
        updateComparison(event);

        // 不一致の場合は入力欄を空欄にする
        var wasMismatch = clearMismatchInput(event, pair);

        // 入力欄を空欄にした後、再度照合結果を更新
        updateComparison(event);

        // 不一致だった場合
        if (wasMismatch) {

          // 現在の入力欄にフォーカスを維持
          focusField(event, pair.input);

          return event;

        }

        // 一致した場合だけ次の不一致欄へ移動
        moveToNextMismatch(event, pair.input);

        return event;

      }
    );

  });


  // ==================================================
  // ⑪ 伝票番号入力欄の変更イベント
  // ==================================================

  bst.event.on(
    "bst.change." + slipNumberPair.input,
    function (event) {

      // 照合結果を画面に反映
      updateComparison(event);

      return event;

    }
  );


  // ==================================================
  // ⑫ 条件付き必須チェックの変更イベント
  // ==================================================

  [
    requiredFieldCondition.conditionField,
    requiredFieldCondition.requiredField
  ].forEach(function (fieldCode) {

    bst.event.on(
      "bst.change." + fieldCode,
      function (event) {

        // 照合結果を画面に反映
        updateComparison(event);

        // 条件付き必須チェックも含めて次の欄へ移動
        moveToNextMismatch(event, fieldCode);

        return event;

      }
    );

  });

  // ==================================================
  // ⑬ ルックアップの変更イベント
  // ==================================================

  bst.event.on(
    "bst.change." + lookupTriggerField,
    function (event) {

      // 照合結果を画面に反映
      updateComparison(event);

      // 最初の不一致欄へフォーカス
      var targets = collectFocusTargets(event.record);

      if (targets.length > 0) {
        focusField(event, targets[0]);
      }

      return event;

    }
  );
  
  // ==================================================
  // チェック担当者の変更イベント
  // ==================================================

  bst.event.on(
    "bst.change.チェック担当者",
    function (event) {

      // 照合結果を画面に反映
      updateComparison(event);

      // 選択された場合は次の不一致欄へ移動
      moveToNextMismatch(event, "チェック担当者");

      return event;

    }
  );

  // ==================================================
  // 出荷日の自動入力・初期フォーカス
  // ==================================================

  bst.event.on(
    "bst.create.load",
    function (event) {

      // 現在の日付を取得
      var today = new Date();

      // YYYY-MM-DD形式に変換
      var dateString =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

      // 出荷日が空欄の場合のみ、今日の日付を設定
      if (event.record["出荷日"].value === "") {
        event.record["出荷日"].value = dateString;
      }

      // 最初に入力する伝票番号照合欄にフォーカス
      focusField(event, lookupTriggerField);

      return event;

    }
  );
    

  // ==================================================
  // ⑭ 新規レコードの保存実行前イベント
  // ==================================================

  bst.event.on(
    "bst.create.submit",
    function (event) {

      // 送信時点の最新の値で全項目を再照合
      mismatchFields = collectMismatches(event.record);

      // 既存の48組の背景色を更新
      fieldPairs.forEach(function (pair) {
        updateFieldAppearance(event, pair);
      });

      // 伝票番号の背景色を更新
      updateFieldAppearance(event, slipNumberPair);

      // 条件付き必須フィールドの背景色を更新
      updateRequiredFieldAppearance(event);

      // チェック担当者の背景色を更新
      update担当者Appearance(event);


      // ----------------------------------------------
      // エラー表示フィールドの画面表示を更新
      // ----------------------------------------------

      var field = event.container.querySelector(
        '[field-id="' + errorFieldCode + '"]'
      );

      var textarea = field
        ? field.querySelector("textarea")
        : null;

      if (textarea) {

        textarea.value =
          createErrorMessage(mismatchFields);

      }


      // ----------------------------------------------
      // レコード側のエラー表示フィールドも更新
      // ----------------------------------------------

      event.record[errorFieldCode].value =
        createErrorMessage(mismatchFields);


      // ----------------------------------------------
      // 不一致があれば保存をキャンセル
      // ----------------------------------------------

      if (mismatchFields.length > 0) {
        event.error = true;
      }

      return event;

    }
  );

})();


