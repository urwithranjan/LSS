lssMvcApp.controllerProvider.register("AddExpenseCtrl", ['$scope', '$controller', '$parse', '$http', 'commonLssService', '$route', '$templateCache', function ($scope, $controller, $parse, $http, commonLssService, $route, $templateCache) {
    updateTokens();

    commonLssService.setTitle("Add Expense");
    localStorageService.add("TPExpenseId", "");
    var oldAmount = "";
    var oldDesc = "";
    var MarkAsPending = "N";
    $scope.HasNewLineItems  = "N";
    $scope.hasNewFilesAdded = "N";
    $scope.prevetDoubleClick = 'Y';
    var params = commonLssService.getPopupParameters();
    if (params != undefined) {
        $scope.Mode = params.Action;
        var _expenseId = params.ExpenseId;
        var _invoiceStatus = params.Status;
    }

    var _DocmanFileDetailsId = 0;
    var _ApprovalLimit = "N";
    $scope.OnScreenLoad = true;
    $scope.DisableAllControls = false;
    $scope.TPEDataExchangeOn = true;
    var formData = new FormData();
    $scope.files;
    $scope.uploadButtonTemplate = $("#templateUploadBtn").html();
    var dt = new Date();
    $scope.curDate = new Date(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
    var bAddNewLineitem = false;
    var bAddNewDocitem = false;
    var CompanyTypeCode = localStorageService.get("userProfileData").CompanyTypeCode;
    localStorageService.add("AllowDuplicateSubmission", "N");

    $scope.TPELineItems = [];
    $scope.TPEDocDetails = [];

    var duplicateExpenseScope = $scope.$new();
    var duplicateExpenseController = $controller('DuplicateExpenseCtrl', {
        $scope: duplicateExpenseScope
    });

    var searchDirScope = $scope.$new();
    var searchDirController = $controller('SearchDirCtrl', {
        $scope: searchDirScope
    });

    var searchMatterScope = $scope.$new();
    var searchMatterController = $controller('SearchMatterCtrl', {
        $scope: searchMatterScope
    });

    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.RequiredFields = GetScreenRequiredFieldsLabels("ThirdPartyExpense");
    var selectedTab = $scope.Labels.BasicInformation;
    $scope.LineItemDataSource;

    if (_invoiceStatus == "PENDING") {
        $scope.Labels.Finish = 'Submit';
    }

    if (_invoiceStatus === "SUBMITTED" && CompanyTypeCode === "D") {
        $scope.Labels.Finish = "Approve";
    }

    if (CompanyTypeCode === "D") {
        $("#btnSaveForLater").hide();
    }
    else {
        $("#btnSaveForLater").show();
    }

    if ($scope.Mode === "I")
        $scope.HeaderContent = $scope.Labels.lblHeader1
    else if ($scope.Mode === "U")
        $scope.HeaderContent = $scope.Labels.lblHeader2
    else
        $scope.HeaderContent = $scope.Labels.lblHeader3

    if ($scope.Mode === "I" || $scope.Mode === "U") {
        $("#btnBack1").hide();
        $("#btnFinish1").hide();
        $("#btnContinue").show();
        $("#BasicInformation").addClass("k-state-active");
        $("#Verify").removeClass("k-state-active");
    }
    else {
        $("#btnBack1").hide();
        $("#btnFinish1").hide();
        $("#btnContinue").hide();
        $("#btnSaveForLater").hide();
        $("#BasicInformation").removeClass("k-state-active");
        $("#Verify").addClass("k-state-active");
    }

    var inputData = {
        iEnvId: localStorageService.get("userProfileData").EnvId,
        iExpenseId: _expenseId
    };

    $.ajax({
        url: getTPExpenseByExpenseIdAPI,
        data: inputData,
        dataType: "json",
        success: function (result) {
            if ($scope.TPEBasicInfo == null) {
                $scope.TPEBasicInfo = result[0];
                if ($scope.TPEBasicInfo != null || $scope.TPEBasicInfo != undefined) {
                    $scope.TPEBasicInfo.InvoiceDate = kendo.toString(kendo.parseDate($scope.TPEBasicInfo.InvoiceDate, 'yyyy-MM-dd'), 'MM/dd/yyyy');// kendo.tostring($scope.TPEBasicInfo.InvoiceDate, 'yyyy-MM-dd');
                    $scope.TPEBasicInfo.PayableAmount = $scope.TPEBasicInfo.InvoiceAmount * $scope.TPEBasicInfo.SharedPct;
                    $scope.TPEBasicInfo.SharedPct = $scope.TPEBasicInfo.SharedPct * 100;
                }
            }
            else
                $scope.TPEBasicInfo;
            if (_expenseId !== "0") { $scope.LineItemDetails(); $scope.VerifyDetails(); }
        },
        error: function (result) {
            if ($scope.TPEBasicInfo == null)
                result;
            else
                $scope.TPEBasicInfo;
        },
        error: function (result) {
            result;
        }
    });

    $("#btnMatterSelect").focus();
    $scope.getselectedtab = function (tabname) {
        var currentTab;
        var tabCurActivate;
        var isValid = true;
        selectedTab = tabname;
        $scope.getMatterSharePct();
        var tabstrip = $("#tabAddExpense").data("kendoTabStrip");
        if (tabstrip.select().length > 0)
            currentTab = tabstrip.select()[0].innerText;
        else
            currentTab = selectedTab;
        if (currentTab === $scope.Labels.BasicInformation) {
            if (!TPEBasicInfoValidator.validate()) {
                isValid = false;
                tabCurActivate = $("#BasicInformation");
                $("#btnMatterSelect").focus();
            }
        }
        else if (currentTab === $scope.Labels.LineItems && _invoiceStatus != "APPROVED") {
            if ($scope.TPELineItems.length < 1) {
                isValid = false;
                tabCurActivate = $("#LineItems");
                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.LineItemsMsg);
                selectedTab = currentTab;
                tabstrip.activateTab(tabCurActivate);
                return false;
            }

            if (!TPELineItemValidator.validate()) {
                isValid = false;
                tabCurActivate = $("#LineItems");
                selectedTab = currentTab;
                tabstrip.activateTab(tabCurActivate);
                return false;
            }
            if (!TPESaveValidation()) {
                isValid = false;
                tabCurActivate = $("#LineItems");
                selectedTab = currentTab;
                tabstrip.activateTab(tabCurActivate);
                return false;
            }
        }
        else if (currentTab === $scope.Labels.DocumentUpload) {
            if ($scope.files != null) {
                if (!TPEDocValidator.validate()) {
                    isValid = false;
                    tabCurActivate = $("#DocumentUpload");
                }
            }
            $scope.DocCntrlsHandle(true);
        }
        $scope.DocItemsGrid = $("#DocItemsGrid").data("kendoGrid");
        if ($scope.DocItemsGrid._data.length >= 1 || $scope.Mode == "V") {
            $scope.DisableDocAdd = true;
            $("#btnDocAddNew").prop("disabled", true).addClass("k-state-disabled");
        }
        else {
            $scope.DisableDocAdd = false;
            $("#btnDocAddNew").prop("disabled", false).removeClass("k-state-disabled");
        }

        if (!isValid) {
            selectedTab = currentTab;
            tabstrip.activateTab(tabCurActivate);
            return false;
        }

    }

    $scope.ValidateLineDoc = function () {
        var isValid = true;
        if (!TPELineItemValidator.validate()) {
            isValid = false;
        }
        if ($scope.files != null) {
            if (!TPEDocValidator.validate()) {
                isValid = false;
            }
        }
        return isValid;
    }

    $("#btnBack1").on("click", function () {
        var tabstrip = $("#tabAddExpense").data("kendoTabStrip");
        var tabToActivate;
        var PrevActivateTab;
        if (selectedTab === $scope.Labels.LineItems) {
            if (TPELineItemValidator.validate() && TPESaveValidation()) {
                tabToActivate = $("#BasicInformation");
                PrevActivateTab = $scope.Labels.BasicInformation;
            }
        }
        else if (selectedTab === $scope.Labels.DocumentUpload) {
            if ($scope.files != null) {
                if (TPEDocValidator.validate()) {
                    tabToActivate = $("#LineItems");
                    PrevActivateTab = $scope.Labels.LineItems;
                }
            }
            else {
                tabToActivate = $("#LineItems");
                PrevActivateTab = $scope.Labels.LineItems;
            }
        }
        else if (selectedTab === $scope.Labels.Verify) {
            tabToActivate = $("#DocumentUpload");
            PrevActivateTab = $scope.Labels.DocumentUpload;
        }
        if (tabToActivate != null) {
            tabstrip.activateTab(tabToActivate);
            $scope.getselectedtab(PrevActivateTab)
        }
    })

    $scope.btnContinue_Click = function () {
        var tabstrip = $("#tabAddExpense").data("kendoTabStrip");
        var tabToActivate;
        var NextActivateTab;
        $scope.getMatterSharePct();
        if (selectedTab === $scope.Labels.BasicInformation) {
            if (TPEBasicInfoValidator.validate()) {
                tabToActivate = $("#LineItems");
                NextActivateTab = $scope.Labels.LineItems;
            }
        }
        else if (selectedTab === $scope.Labels.LineItems) {
            if ($scope.TPELineItems.length < 1) {
                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.LineItemsMsg)
                return false;
            }
            if (TPELineItemValidator.validate() && TPESaveValidation()) {
                tabToActivate = $("#DocumentUpload");
                NextActivateTab = $scope.Labels.DocumentUpload;
            }
        }
        else if (selectedTab === $scope.Labels.DocumentUpload) {
            if ($scope.files != null) {
                if (TPEDocValidator.validate()) {
                    tabToActivate = $("#Verify");
                    NextActivateTab = $scope.Labels.Verify;
                }
            }
            else {
                tabToActivate = $("#Verify");
                NextActivateTab = $scope.Labels.Verify;
            }
        }
        if (tabToActivate != null) {
            tabstrip.activateTab(tabToActivate);
            $scope.getselectedtab(NextActivateTab)
        }
    };

    $scope.getMatterSharePct = function () {
        if ($scope.TPEBasicInfo != null) {
            $scope.MatterId = $scope.TPEBasicInfo.MatterId;
            $scope.InvAmount = $scope.TPEBasicInfo.InvoiceAmount;
            if ($scope.MatterId > 0 && $scope.InvAmount !== null) {
                $.ajax({
                    url: getSharePctByMatterId,
                    dataType: "json",
                    data: {
                        EnvId: localStorageService.get("userProfileData").EnvId,
                        MatterId: $scope.MatterId
                    },
                    async: true,
                    cache: false,
                    success: function (result) {
                        if (result) {
                            var sharedPct = result / 100;
                            $scope.TPEBasicInfo.PayableAmount = $scope.TPEBasicInfo.InvoiceAmount * sharedPct;
                            $scope.TPEBasicInfo.SharedPct = result;
                        }
                    },
                    error: function (result) {
                    }
                });
            }
        }
    }

    $scope.AddExpenseOptions = {
        change: function (e) {
            var tabstrip = $("#tabAddExpense").data("kendoTabStrip");
            if ($scope.Mode === "V") {
                $("#btnBack1").hide();
                $("#btnFinish1").hide();
                $("#btnContinue").hide();
                if ($scope.OnScreenLoad) {
                    $scope.DocItemDetails();
                    $scope.OnScreenLoad = false;
                }
            }
            else {
                if (selectedTab === $scope.Labels.BasicInformation) {
                    $("#btnBack1").hide();
                    $("#btnFinish1").hide();
                    $("#btnContinue").show();
                }
                else if (selectedTab === $scope.Labels.LineItems) {
                    $("#btnBack1").show();
                    $("#btnFinish1").hide();
                    $("#btnContinue").show();
                    if ($scope.OnScreenLoad) {
                        $scope.LineItemDetails();
                        $scope.OnScreenLoad = false;
                    }
                }
                else if (selectedTab === $scope.Labels.DocumentUpload) {
                    $("#btnBack1").show();
                    $("#btnFinish1").hide();
                    $("#btnContinue").show();
                    //$scope.DocUploadDetails();
                    if ($scope.OnScreenLoad) {
                        $scope.DocItemDetails();
                        $scope.OnScreenLoad = false;
                    }
                }
                else if (selectedTab === $scope.Labels.Verify) {
                    $("#btnBack1").show();
                    $("#btnFinish1").show();
                    $("#btnContinue1").hide();
                    if (_invoiceStatus == "APPROVED") {
                        $("#btnFinish1").hide();
                        $("#btnSaveForLater").hide();

                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                    }

                    $scope.VerifyDetails();
                }
            }
        }
    }

    $scope.btnFinish_Click = function () {
        MarkAsPending = "N";
        if ($scope.prevetDoubleClick == 'Y') {
            $scope.prevetDoubleClick = 'N';
            $scope.SaveThirdPartyExpense();
            setTimeout(function () {
                $scope.prevetDoubleClick = 'Y';
            }, 500);
        }
    };

    $("#InvoiceDate").keypress(function (evt) {
        var isValid = false;
        var keycode = evt.charCode || evt.keyCode;

        var dateLen = $("#InvoiceDate").val().length;
        if (dateLen >= 10) return false;

        // 8-Backspace, 9-Tab, 48To57- 0 to 9, 46-Del, 37 & 39 - arrow keys, 191-forward slash
        if (keycode == 8 || keycode == 9 || (keycode >= 47 && keycode <= 57) || keycode == 46 || keycode == 37 || keycode == 39 || keycode == 191) {
            isValid = true;
        }
        return isValid;
    });

    $("#AuthorDate").keypress(function (evt) {
        var isValid = false;
        var keycode = evt.charCode || evt.keyCode;

        var dateLen = $("#AuthorDate").val().length;
        if (dateLen >= 10) return false;

        // 8-Backspace, 9-Tab, 48To57- 0 to 9, 46-Del, 37 & 39 - arrow keys, 191-forward slash
        if (keycode == 8 || keycode == 9 || (keycode >= 47 && keycode <= 57) || keycode == 46 || keycode == 37 || keycode == 39 || keycode == 191) {
            isValid = true;
        }
        return isValid;
    });

    $("#Vendor").keypress(function (evt) {
        var isValid = false;
        var keycode = evt.charCode || evt.keyCode;
        if (keycode == 9) { //allow Tab through
            isValid = true;
        }
        return isValid;
    });

    $("#ChangeDate").keypress(function (evt) {
        var isValid = false;
        var keycode = evt.charCode || evt.keyCode;

        var dateLen = $("#ChangeDate").val().length;
        if (dateLen >= 10) return false;

        // 8-Backspace, 9-Tab, 48To57- 0 to 9, 46-Del, 37 & 39 - arrow keys, 191-forward slash
        if (keycode == 8 || keycode == 9 || (keycode >= 47 && keycode <= 57) || keycode == 46 || keycode == 37 || keycode == 39 || keycode == 191) {
            isValid = true;
        }
        return isValid;
    });

    function TPESaveValidation() {
        var isValid = true;
        var chargeDateVal = $("#ChangeDate").val();

        if ((typeof chargeDateVal !== null || chargeDateVal !== "") && (!$("#ChangeDate")[0].disabled)) {

            var newDate = kendo.toString(kendo.parseDate($("#ChangeDate").val()), 'MM/dd/yyyy');
            var oldDate = kendo.toString(kendo.parseDate($scope.TPELineItem.TaskDate), 'MM/dd/yyyy');
            var newAmount = $("#Amount").val();
            var newDesc = $("#ItemDescription").val();
            var newUtbms = $("#UTBMSCodeComboBox").val();
            var oldUtbms = $scope.TPELineItem.UTBMSCodeId.toString();

            if (newDate !== oldDate || newAmount !== oldAmount || newDesc !== oldDesc || newUtbms !== oldUtbms) {
                bootbox.alert({ message: $scope.Labels.LINotSavedMsg, title: $scope.Labels.LegalSolutionsSuite });
                isValid = false;
            }
        }
        return isValid;
    }

    var TPELineItemValidator = $("#myTPELineItem").kendoValidator({
        rules: {
            UTBMSCodeRule: function (input) {
                var isValid = true;
                var UTBMSCodeVal = $('#UTBMSCodeComboBox').data("kendoComboBox").value();
                if (input.is("[name=UTBMSCodeComboBox]")) {
                    if (typeof UTBMSCodeVal == null || UTBMSCodeVal == "0")
                        isValid = false;
                }
                return isValid;
            },
            ItemAmountRule: function (input) {
                var isValid = true;
                var amountVal = $("#Amount").val();
                if (input.is("[name=Amount]")) {
                    if (typeof amountVal == null || amountVal == "")
                        isValid = false;
                }
                return isValid;
            },
            ChargeDateRule: function (input) {
                var isValid = true;
                var chargeDateVal = $("#ChangeDate").val();
                if (input.is("[name=ChangeDate]")) {
                    if (typeof chargeDateVal == null || chargeDateVal == "")
                        isValid = false;
                }
                return isValid;
            },
            ItemDescriptionRule: function (input) {
                var isValid = true;
                var ItemDescriptionVal = $('#ItemDescription').val();
                if (input.is("[name=ItemDescription]")) {
                    if (typeof ItemDescriptionVal == null || ItemDescriptionVal == "")
                        isValid = false;
                }
                return isValid;
            },
            ChargeDateRule2: function (input) {
                var isValid = true;
                var changeDateVal1 = $("#ChangeDate").data("kendoDatePicker");
                var InvDateVal = $scope.TPEBasicInfo.InvoiceDate;
                if (input.is("[name=ChangeDate]")) {
                    if (changeDateVal1 !== null && InvDateVal !== null) {
                        if (kendo.parseDate(changeDateVal1.value()) !== null && kendo.parseDate(InvDateVal) !== null) {
                            if (kendo.parseDate(changeDateVal1.value()) > kendo.parseDate(InvDateVal))
                                isValid = false;
                        }
                    }
                }
                return isValid;
            }
        },
        messages: {
            ItemAmountRule: $scope.Labels.ItemAmountReq,
            ChargeDateRule: $scope.Labels.ChargeDateReq,
            UTBMSCodeRule: $scope.Labels.UTBMSCodeReq,
            ItemDescriptionRule: $scope.Labels.ItemDescriptionReq,
            ChargeDateRule2: $scope.Labels.ChargeInvoiceDateMsg,
        }
    }).data("kendoValidator");


    var TPEBasicInfoValidator = $("#BasicInfo").kendoValidator({
        rules: {
            MatterNameRule: function (input) {
                var isValid = true;
                var matterNameVal = $("#MatterName").val();
                if (input.is("[name=MatterName]")) {
                    if (typeof matterNameVal == null || matterNameVal == "")
                        isValid = false;
                }
                return isValid;
            },
            VendorRule: function (input) {
                var isValid = true;
                var VendorVal = $("#Vendor").val();
                if (input.is("[name=Vendor]")) {
                    if (typeof VendorVal == null || VendorVal == "")
                        isValid = false;
                }
                return isValid;
            },
            InvoiceAmountRule: function (input) {
                var isValid = true;
                var invoiceAmountVal = $("#InvoiceAmount").val();
                if (input.is("[name=InvoiceAmount]")) {
                    if (typeof invoiceAmountVal == null || invoiceAmountVal == "")
                        isValid = false;
                }
                return isValid;
            },
            InvoiceAmountPositiveRule: function (input) {
                var isValid = true;
                var invoiceAmountVal = $("#InvoiceAmount").val();
                if (input.is("[name=InvoiceAmount]")) {
                    if (invoiceAmountVal < 0)
                        isValid = false;
                }
                return isValid;
            },
            InvoiceDateRule: function (input) {
                var isValid = true;
                var invoiceDateVal = $("#InvoiceDate").val();
                if (input.is("[name=InvoiceDate]")) {
                    if (typeof invoiceDateVal == null || invoiceDateVal == "")
                        isValid = false;
                }
                return isValid;
            },
            InvoiceDateRule1: function (input) {
                var isValid = true;
                var InvoiceDateVal = $("#InvoiceDate").data("kendoDatePicker");
                if (input.is("[name=InvoiceDate]")) {
                    if (InvoiceDateVal !== null) {
                        if (kendo.parseDate(InvoiceDateVal.value()) > kendo.parseDate(new Date()))
                            isValid = false;
                    }
                }
                return isValid;
            }
        },
        messages: {
            InvoiceAmountRule: $scope.Labels.InvoiceAmountReq,
            InvoiceAmountPositiveRule: $scope.Labels.InvoiceAmountPositive,//'Invoice amount should be a positive number',
            InvoiceDateRule: $scope.Labels.InvoiceDateReq,
            MatterNameRule: $scope.Labels.MatterNameReq,
            VendorRule: $scope.Labels.VendorReq,
            InvoiceNoRule: $scope.Labels.InvoiceNoReq,
            InvoiceDateRule1: $scope.Labels.InvoiceDateMsg1
        }
    }).data("kendoValidator");

    $scope.InvoiceDtChange = function (ctr) {
        //TPEBasicInfoValidator.validate();
    }

    $scope.onClickTab = function (tab) {
        tabSeqNo = tab.id;
        tabDetailId = tab.detailId;
    }

    $scope.BasicInfo = function () {
    }

    $scope.DocUploadDetails = function () {
        if (typeof $scope.TPEBasicInfo !== 'undefined') {
            if (typeof $scope.TPEBasicInfo.DocmanFileDetailsId !== 'undefined')
                _DocmanFileDetailsId = $scope.TPEBasicInfo.DocmanFileDetailsId;
        }

        var inputData = {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            iDocId: _DocmanFileDetailsId
        };

        $.ajax({
            url: getTPEDocumentDetailsAPI,
            data: inputData,
            dataType: "json",
            success: function (result) {

                if ($scope.TPEDocDetails.length == 0) {
                    $scope.TPEDocDetails = result;
                    if (($scope.TPEDocDetails != null) && ($scope.TPEDocDetails != undefined) && ($scope.TPEDocDetails.length > 0)) {
                        for (var i = 0; i < $scope.TPEDocDetails.length; i++) {
                            $scope.TPEDocDetails[i].authored_dt = kendo.toString(kendo.parseDate($scope.TPEDocDetails[i].authored_dt, 'yyyy-MM-dd'), 'MM/dd/yyyy');
                        }
                    }
                }
                else
                    options.success($scope.TPEDocDetails);
            },
            error: function (result) {
                if ($scope.TPEDocDetails.length == 0)
                    options.error(result);
                else
                    options.error($scope.TPEDocDetails);
            }
        });
    }

    $scope.LICntrlsHandle = function (bValue) {
        if (!bValue) {
            $("#ChangeDate").prop("disabled", false).removeClass("k-state-disabled");
            $("#UTBMSCodeComboBox").prop("disabled", false).removeClass("k-state-disabled");
            $("#Amount").prop("disabled", false).removeClass("k-state-disabled");
            $("#ItemDescription").prop("disabled", false).removeClass("k-state-disabled");
            $("#btnSave1").prop("disabled", false).removeClass("k-state-disabled");
            $("#btnDelete1").prop("disabled", false).removeClass("k-state-disabled");
            $("#btnReset1").prop("disabled", false).removeClass("k-state-disabled");
        }
        else {
            $("#ChangeDate").prop("disabled", true).addClass("k-state-disabled");
            $("#UTBMSCodeComboBox").prop("disabled", true).addClass("k-state-disabled");
            $("#Amount").prop("disabled", true).addClass("k-state-disabled");
            $("#ItemDescription").prop("disabled", true).addClass("k-state-disabled");
            $("#btnSave1").prop("disabled", true).addClass("k-state-disabled");
            $("#btnDelete1").prop("disabled", true).addClass("k-state-disabled");
            $("#btnReset1").prop("disabled", true).addClass("k-state-disabled");
        }
    }

    $scope.DocCntrlsHandle = function (bValue) {

        if (!bValue) {
            $("#files").prop("disabled", false).removeClass("k-state-disabled");
            $("#Title").prop("disabled", false).removeClass("k-state-disabled");
            $("#AuthorBy").prop("disabled", false).removeClass("k-state-disabled");
            $("#AuthorDate").prop("disabled", false).removeClass("k-state-disabled");
            $("#Keywords").prop("disabled", false).removeClass("k-state-disabled");
            $("#FileDescription").prop("disabled", false).removeClass("k-state-disabled");
            $("#btnDocsave").prop("disabled", false).removeClass("k-state-disabled");
            $("#btnDocdelete").prop("disabled", false).removeClass("k-state-disabled");
            $("#btnDocReset").prop("disabled", false).removeClass("k-state-disabled");
            $scope.DisableAllControls = false;
        }
        else {
            $("#files").prop("disabled", true).addClass("k-state-disabled");
            $("#Title").prop("disabled", true).addClass("k-state-disabled");
            $("#AuthorBy").prop("disabled", true).addClass("k-state-disabled");
            $("#AuthorDate").prop("disabled", true).addClass("k-state-disabled");
            $("#Keywords").prop("disabled", true).addClass("k-state-disabled");
            $("#FileDescription").prop("disabled", true).addClass("k-state-disabled");
            $("#btnDocsave").prop("disabled", true).addClass("k-state-disabled");
            $("#btnDocdelete").prop("disabled", true).addClass("k-state-disabled");
            $("#btnDocReset").prop("disabled", true).addClass("k-state-disabled");
            $scope.DisableAllControls = true;
        }

        $scope.DocItemsGrid = $("#DocItemsGrid").data("kendoGrid");
        if ($scope.DocItemsGrid._data.length >= 1 || $scope.Mode == "V") {
            $("#btnDocAddNew").prop("disabled", true).addClass("k-state-disabled");
        }
        else {
            $("#btnDocAddNew").prop("disabled", false).removeClass("k-state-disabled");
        }
    }

    //Verify Tab Code

    $scope.VerifyDetails = function () {

        var inputData = {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            iEmpId: localStorageService.get("userProfileData").EmployeeId,
            iExpenseId: _expenseId
        };

        $scope.LineItemDataSourceVerify = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getExpenseLineItemsAPI,
                        data: inputData,
                        dataType: "json",
                        success: function (result) {
                            if ($scope.TPELineItems == null) {
                                $scope.TPELineItems = result;
                                options.success(result);
                            }
                            else
                                options.success($scope.TPELineItems);
                        },
                        error: function (result) {
                            if ($scope.TPELineItems == null)
                                options.error(result);
                            else
                                options.error($scope.TPELineItems);
                        }
                    });
                }
            },
            pageSize: $scope.verifyLineItemGridOptions.pageable.pageSize,
            schema: {
                model: {
                    fields: {
                        LineItemId: { type: "number" },
                        LISEQ: { type: "number" },
                        TaskDate: { type: "string" },
                        UTBMSCodeId: { type: "number" },
                        UTBMSCode: { type: "string" },
                        ItemAmount: { type: "string" },
                        Description: { type: "string" }
                    }
                }
            }
        });


        if (typeof $scope.TPEBasicInfo !== 'undefined') {
            if (typeof $scope.TPEBasicInfo.DocmanFileDetailsId !== 'undefined')
                _DocmanFileDetailsId = $scope.TPEBasicInfo.DocmanFileDetailsId;
        }

        var inputData1 = {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            iDocId: _DocmanFileDetailsId
        };

        $scope.DocumentDataSource = new kendo.data.DataSource({
            transport: {
                read: function (options) {

                    $.ajax({
                        url: getTPEDocumentDetailsAPI,
                        data: inputData1,
                        dataType: "json",
                        success: function (result) {

                            if ($scope.TPEDocDetails.length == 0) {
                                $scope.TPEDocDetails = result;
                            }
                            else {
                                if ($scope.files != null) {

                                    for (var i = 0; i < $scope.files.length; i++) {
                                        $scope.TPEDocDetails[i].file_name = $scope.files[i].rawFile.name;
                                    }
                                }
                            }
                            options.success($scope.TPEDocDetails);
                        },
                        error: function (result) {
                            if ($scope.TPEDocDetails.length == 0)
                                options.error(result);
                            else
                                options.error($scope.TPEDocDetails);
                        }
                    });
                }
            },
            pageSize: $scope.verifyDocGridOptions.pageable.pageSize,
            schema: {
                model: {
                    fields: {
                        docman_file_details_id: { type: "number" },
                        docman_files_id: { type: "number" },
                        version_num: { type: "string" },
                        docman_name: { type: "string" },
                        detail_doc_name: { type: "string" },
                        file_name: { type: "string" },
                        file_description: { type: "string" },
                        Keywords: { type: "string" },
                        authored_by: { type: "string" },
                        authored_dt: { type: "string" }
                    }
                },
                total: function (response) {
                    if (typeof $scope.TPEDocDetails === 'undefined') {
                        return 0;
                    }
                    else {
                        if (typeof $scope.TPEDocDetails.length === 'undefined') {
                            if (typeof $scope.TPEDocDetails.file_name === 'undefined') {
                                return 0;
                            } else {
                                return 1;
                            }
                        }
                        else
                            return $scope.TPEDocDetails.length;
                    }
                },
            }
        });

        $scope.verifyDocGrid = $("#verifyDocGrid").data("kendoGrid");
        if ($scope.verifyDocGrid !== null)
            $scope.verifyDocGrid.setDataSource($scope.DocumentDataSource);

        $scope.DocItemsGrid = $("#DocItemsGrid").data("kendoGrid");
        if ($scope.DocItemsGrid !== null)
            $scope.DocItemsGrid.setDataSource($scope.DocumentDataSource);

        $scope.verifyLineItemGrid = $("#verifyLineItemGrid").data("kendoGrid");
        if ($scope.verifyLineItemGrid !== null)
            $scope.verifyLineItemGrid.setDataSource($scope.LineItemDataSourceVerify);

    }

    $scope.verifyLineItemGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Verify Line Item Grid Data Export', 'verifyLineItemGrid'));
    $scope.verifyLineItemGridOptions.scrollable = false;
    $scope.verifyLineItemGridOptions.autoBind = true;
    $scope.verifyLineItemGridOptions.columns = [{ field: "TaskDate", title: $scope.Labels.Date, template: "#= kendo.toString(kendo.parseDate(TaskDate, 'yyyy-MM-dd'), 'MM/dd/yyyy') #" },
        { field: "UTBMSCode", title: $scope.Labels.UTBMSCode },
        { field: "Description", title: $scope.Labels.Description },
        { field: "ItemAmount", title: $scope.Labels.Amount, format: "{0:c}" }
    ];

    $scope.verifyLineItemGridOptions.dataSource = $scope.LineItemDataSourceVerify;


    $scope.verifyDocGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Verify Doc Grid Data Export', 'verifyDocGrid'));
    $scope.verifyDocGridOptions.scrollable = false;
    $scope.verifyDocGridOptions.autoBind = true;
    if (_expenseId !== 0) {
        $scope.verifyDocGridOptions.columns = [{ field: "detail_doc_name", title: $scope.Labels.Title1 },
            { field: "docman_file_details_id", hidden: true },
            { field: "file_name", title: $scope.Labels.TPEFileName, template: '<a href="##" ng-click="openTPEDoc(#=docman_file_details_id#, $event)">#=file_name#</a>' },
            { field: "file_description", title: $scope.Labels.Description }];
    }
    else {
        $scope.verifyDocGridOptions.columns = [{ field: "detail_doc_name", title: $scope.Labels.Title1 },
            { field: "docman_file_details_id", hidden: true },
            { field: "file_name", title: $scope.Labels.TPEFileName },
            { field: "file_description", title: $scope.Labels.Description }];
    }

    $scope.verifyDocGridOptions.dataSource = $scope.DocumentDataSource;

    var LineItemsOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Line Item Grid Data Export', 'LineItemsGrid'));

    $scope.LineItemDetails = function () {

        var inputData = {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            iEmpId: localStorageService.get("userProfileData").EmployeeId,
            iExpenseId: _expenseId
        };

        $scope.LineItemDataSource = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getExpenseLineItemsAPI,
                        data: inputData,
                        dataType: "json",
                        success: function (result) {
                            if ($scope.TPELineItems.length === 0 || $scope.TPELineItems == null) {
                                $scope.TPELineItems = result;
                                options.success(result);
                            }
                            else
                                options.success($scope.TPELineItems);

                            if ($scope.TPELineItems.length > 0 && $scope.TPEDataExchangeOn)
                                $("#btnVWExpRsrv").prop("disabled", false);
                            else
                                $("#btnVWExpRsrv").prop("disabled", true);

                        },
                        error: function (result) {
                            if ($scope.TPELineItems == null)
                                options.error(result);
                            else
                                options.error($scope.TPELineItems);
                        }
                    });
                }
            },
            pageSize: LineItemsOptions.pageable.pageSize,
            schema: {
                model: {
                    fields: {
                        LineItemId: { type: "number" },
                        LISEQ: { type: "number" },
                        TaskDate: { type: "string" },
                        UTBMSCodeId: { type: "number" },
                        UTBMSCode: { type: "string" },
                        ItemAmount: { type: "string" },
                        Description: { type: "string" }
                    }
                }
            }
        });

        $scope.LineItemsGrid = $("#LineItemsGrid").data("kendoGrid");
        if ($scope.LineItemsGrid !== undefined && $scope.LineItemsGrid !== null)
            $scope.LineItemsGrid.setDataSource($scope.LineItemDataSource);

        $scope.LICntrlsHandle(!bAddNewLineitem);

    }

    var DocItemsOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Document Item Grid Data Export', 'DocItemsGrid'));

    $scope.DocItemDetails = function () {
        $scope.DocItemsGrid = $("#DocItemsGrid").data("kendoGrid");
        if ($scope.DocItemsGrid !== undefined && $scope.DocItemsGrid !== null)
            $scope.DocItemsGrid.setDataSource($scope.DocumentDataSource);

        $scope.DocCntrlsHandle(!bAddNewDocitem);
    }

    $scope.SaveBasicInfo = function () {

    }

    var lineItemsString = "";
    var OnelineItemString;
    $scope.ConvertLineItemString = function () {
        lineItemsString = "";
        OnelineItemString = null;
        for (var i = 0; i < $scope.TPELineItems.length; i++) {
            var dataItem = $scope.TPELineItems[i];
            if (dataItem.LineItemId == 0)
                OnelineItemString = '-2' + "^#^" + _expenseId + "^#^" + dataItem.UTBMSCodeId + "^#^" + dataItem.Description + "^#^" + dataItem.ItemAmount + "^#^" + kendo.toString(kendo.parseDate(dataItem.TaskDate, 'yyyy-MM-dd'), 'MM/dd/yyyy') + "^#^" + dataItem.LISEQ + "^#^" + localStorageService.get("userProfileData").EmployeeId + "^#^"
            else
                OnelineItemString = dataItem.LineItemId + "^#^" + _expenseId + "^#^" + dataItem.UTBMSCodeId + "^#^" + dataItem.Description + "^#^" + dataItem.ItemAmount + "^#^" + kendo.toString(kendo.parseDate(dataItem.TaskDate, 'yyyy-MM-dd'), 'MM/dd/yyyy') + "^#^" + dataItem.LISEQ + "^#^" + localStorageService.get("userProfileData").EmployeeId + "^#^"
            if (lineItemsString == "")
                lineItemsString = OnelineItemString + "~#~";
            else
                lineItemsString = lineItemsString + OnelineItemString + "~#~"
            OnelineItemString = ""
        }
    }

    $scope.SaveThirdPartyExpense = function () {
        if ($scope.TPELineItems.length > 0) {
            $scope.ConvertLineItemString();
        } else if ( MarkAsPending === "N") {
            var tabstrip = $("#tabAddExpense").data("kendoTabStrip");
            var items = tabstrip.items();
            showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.LineItemsMsg)
            return false;
        }
        $scope.SaveAllTPEData();
    }

    $scope.ResetChanges = function () {
        $scope.TPELineItem = $scope.TPELineItems[-1];
        $('#Amount').data('kendoNumericTextBox').value(null);
        $("#ChangeDate").data("kendoDatePicker").value(null);
        var UTBMSCodeComboBoxCtrl = $("#UTBMSCodeComboBox").data("kendoComboBox");
        UTBMSCodeComboBoxCtrl.select(0);
        $('#ItemDescription').val("");
        bAddNewLineitem = false;
    }

    $scope.ResetDocChanges = function () {
        $(".k-i-close.k-i-x").parent().click();
        $scope.onRemove();
        bAddNewDocitem = false;
    }

    $scope.DeleteData = function () {
        var hidLISeq = $("#hidLISeq").val();
        if (hidLISeq != 0) {
            bAddNewLineitem = false;
            bootbox.dialog({
                message: $scope.Labels.DeleteMsg,
                title: $scope.Labels.LegalSolutionsSuite,
                buttons: {
                    Yes: {
                        label: "Yes",
                        callback: function () {
                            var lihidLineItemId = $("#hidLineItemId").val();
                            for (var i = 0; i < $scope.TPELineItems.length; i++) {
                                var dataItem = $scope.TPELineItems[i];
                                if (dataItem.LISEQ == hidLISeq && dataItem.LineItemId == lihidLineItemId) {
                                    var index = $scope.TPELineItems.indexOf(dataItem);
                                    $scope.TPELineItems.splice(index, 1);
                                }
                            }
                            $scope.LineItemDetailsRefresh();
                            $scope.ResetChanges();
                            $scope.LICntrlsHandle(true);
                        }
                    },
                    NO: {
                        label: "No"
                    }
                }
            });
        }
    }

    $scope.DeleteDocData = function () {
        var hidVersionNum = $("#hidVersionNum").val();
        if (hidVersionNum != 0) {
            let grid = $("#DocItemsGrid").data("kendoGrid");
            let row = grid.select();
            if (row != null && row.length > 0) {
                bAddNewDocitem = false;
                bootbox.dialog({
                    message: $scope.Labels.DeleteMsg,
                    title: $scope.Labels.LegalSolutionsSuite,
                    buttons: {
                        Yes: {
                            label: "Yes",
                            callback: function () {
                                var hidDocmanFileDetailsId = $("#hidDocmanFileDetailsId").val();
                                for (var i = 0; i < $scope.TPEDocDetails.length; i++) {
                                    var dataItem = $scope.TPEDocDetails[i];
                                    if (dataItem.version_num == hidVersionNum) {
                                        var index = $scope.TPEDocDetails.indexOf(dataItem);
                                        $scope.TPEDocDetails.splice(index, 1);
                                    }
                                }
                                $scope.DocItemDetailsRefresh();
                                $scope.ResetDocChanges();
                                $scope.DocCntrlsHandle(true);
                            }
                        },
                        NO: {
                            label: "No"
                        }
                    }
                });
            }
        }
    }

    $scope.LineItemDetailsRefresh = function () {
        var dsLineItem = new kendo.data.DataSource({
            transport: {
                read: function (e) {
                    e.success($scope.TPELineItems);
                }
            },
            pageSize: 10,
            schema: {
                model: {
                    fields: {
                        LineItemId: { type: "number" },
                        LISEQ: { type: "number" },
                        TaskDate: { type: "string" },
                        UTBMSCodeId: { type: "number" },
                        UTBMSCode: { type: "string" },
                        ItemAmount: { type: "string" },
                        Description: { type: "string" }
                    }
                }
            }
        });
        $scope.LineItemsGrid = $("#LineItemsGrid").data("kendoGrid");
        $scope.LineItemsGrid.setDataSource(dsLineItem);
    }

    $scope.DocItemDetailsRefresh = function () {
        var dsDocItem = new kendo.data.DataSource({
            transport: {
                read: function (e) {
                    e.success($scope.TPEDocDetails);
                }
            },
            pageSize: 10,
            schema: {
                model: {
                    fields: {
                        docman_file_details_id: { type: "number" },
                        docman_files_id: { type: "number" },
                        version_num: { type: "string" },
                        docman_name: { type: "string" },
                        detail_doc_name: { type: "string" },
                        file_name: { type: "string" },
                        file_description: { type: "string" },
                        Keywords: { type: "string" },
                        authored_by: { type: "string" },
                        authored_dt: { type: "string" }
                    }
                }
            }
        });

        $scope.DocItemsGrid = $("#DocItemsGrid").data("kendoGrid");
        $scope.DocItemsGrid.setDataSource(dsDocItem);
    }

    $scope.SaveChanges = function () {
        var dt = new Date($("#ChangeDate").val());
        var liTaskDate = kendo.toString(dt.getFullYear() + '-' + (dt.getMonth() + 1) + '-' + dt.getDate());
        var liUTBMSCodeId = $('#UTBMSCodeComboBox').data("kendoComboBox").value();
        var liUTBMSCode = $("#UTBMSCodeComboBox").data("kendoComboBox").text();
        var liItemAmount = $("#Amount").val();
        var liDescription = $("#ItemDescription").val();
        var lihidLineItemId = $("#hidLineItemId").val();
        var hidLISeq = $("#hidLISeq").val();
        var addLItem = true;
        //var datepicker = $("#ChangeDate").data("kendoDatePicker");
        if (TPELineItemValidator.validate()) {
            if (liTaskDate != "" && liUTBMSCodeId != 0 && liItemAmount != "") {
                for (var i = 0; i < $scope.TPELineItems.length; i++) {
                    var dataItem = $scope.TPELineItems[i];
                    if (dataItem.LISEQ == hidLISeq) {
                        addLItem = false;
                        dataItem.LineItemId = lihidLineItemId;
                        dataItem.LISEQ = hidLISeq;
                        dataItem.TaskDate = liTaskDate;
                        dataItem.UTBMSCodeId = liUTBMSCodeId;
                        dataItem.UTBMSCode = liUTBMSCode;
                        dataItem.ItemAmount = liItemAmount;
                        dataItem.Description = liDescription;
                        $scope.TPELineItems[i] = dataItem;
                    }
                }

                if (addLItem) {
                    var MaxLiVal = 0;
                    if ($scope.TPELineItems.length > 0)
                        MaxLiVal = $scope.TPELineItems[$scope.TPELineItems.length - 1].LISEQ
                    $("#hidLISeq").val(MaxLiVal + 1);
                    var hidLISeq = $("#hidLISeq").val();
                    if (hidLISeq == "") hidLISeq = 1;
                    if (lihidLineItemId == "") lihidLineItemId = 0;
                    var selectedDataItems = [];
                    selectedDataItems.push({ LISEQ: hidLISeq, LIRecType: 'N', LineItemId: lihidLineItemId, TaskDate: liTaskDate, UTBMSCodeId: liUTBMSCodeId, UTBMSCode: liUTBMSCode, ItemAmount: liItemAmount, Description: liDescription });
                    $scope.TPELineItems.push(selectedDataItems[0]);
                }
                $scope.LineItemDetails();
                $scope.addLineItem();
                $scope.TPELineItem = $scope.TPELineItems[-1];
                $('#Amount').data('kendoNumericTextBox').value(null);
                $scope.LICntrlsHandle(true);
                bAddNewLineitem = false;
            }
        }
    }

    $scope.SaveDocChanges = function () {
        var authoredDt;
        if ($("#AuthorDate").val() !== "") {
            var dt = new Date($("#AuthorDate").val());
            authoredDt = kendo.toString(dt.getFullYear() + '-' + (dt.getMonth() + 1) + '-' + dt.getDate());
        }
        else {
            authoredDt = new Date().toJSON().slice(0, 10).replace(/-/g, '/');
        }

        var title = $("#Title").val();
        var authorBy = $("#AuthorBy").val();
        var keywords = $("#Keywords").val();
        var FileDescription = $("#FileDescription").val();
        var hidDocmanFileDetailsId = $("#hidDocmanFileDetailsId").val();
        var hidVersionNum = $("#hidVersionNum").val();
        var addDItem = true;

        if ((TPEDocValidator.validate()) && ($scope.files != null)) {
            for (var i = 0; i < $scope.TPEDocDetails.length; i++) {
                var dataItem = $scope.TPEDocDetails[i];
                if (dataItem.version_num == hidVersionNum) {
                    addDItem = false;
                    dataItem.authored_dt = authoredDt;
                    dataItem.detail_doc_name = title;
                    dataItem.Keywords = keywords;
                    dataItem.file_name = $scope.files[i].rawFile.name;
                    dataItem.fileBytes = $scope.files[i].size;
                    dataItem.fileContentType = $scope.files[i].rawFile.type;
                    var len = $scope.files[i].extension.length;
                    dataItem.fileExtension = ($scope.files[i].extension).substring(1, len);
                    dataItem.file_description = FileDescription;
                    dataItem.authored_by = authorBy;
                    $scope.TPEDocDetails[i] = dataItem;
                }
            }

            if (addDItem) {
                var MaxLiVal = 0;
                if ($scope.TPEDocDetails.length > 0)
                    MaxLiVal = $scope.TPEDocDetails[$scope.TPEDocDetails.length - 1].version_num
                $("#hidVersionNum").val(MaxLiVal + 1);
                var hidVersionNum = $("#hidVersionNum").val();
                if (hidVersionNum == "") hidVersionNum = 1;
                if (hidDocmanFileDetailsId == "") hidDocmanFileDetailsId = 0;

                $scope.TPEDocDetails.push({
                    version_num: hidVersionNum, authored_dt: authoredDt, authored_by: authorBy, detail_doc_name: title, Keywords: keywords, file_name: $scope.files[0].rawFile.name, fileBytes: $scope.files[0].size,
                    fileContentType: $scope.files[0].rawFile.type, fileContentLength: $scope.filesizeinbytes, fileExtension: ($scope.files[0].extension).substring(1, $scope.files[0].extension.length), file_description: FileDescription
                });
            }
            $scope.DocItemDetails();
            $scope.addDocItem();
            $scope.TPEDocDetail = $scope.TPEDocDetails[-1];
            $('#Amount').data('kendoNumericTextBox').value(null);
            $scope.DocCntrlsHandle(true);
            bAddNewDocitem = false;
        }
    }

    //UTBMSCodeComboBox Datasources used for comboBoxes
    $scope.UTBMSCodeDataSource = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: getUTBMSExpenseCodesAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId,
                    },
                    dataType: "json",
                    success: function (result) {
                        result.unshift({ "UTASK_ID": "0", "UTASK_DESC": "" });
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    $scope.addLineItem = function ($event) {
        if (_invoiceStatus != "APPROVED") {
            $scope.LICntrlsHandle(false);
            $scope.DisableAllControls = false;
        }
        else {
            $scope.LICntrlsHandle(true);
            $scope.DisableAllControls = true;
        }

        if ($event !== undefined)
            $event.preventDefault();
        bAddNewLineitem = true;
        $("#ChangeDate").data("kendoDatePicker").value(null);
        var UTBMSCodeComboBoxCtrl = $("#UTBMSCodeComboBox").data("kendoComboBox");
        UTBMSCodeComboBoxCtrl.select(0);
        $("#hidLISeq").val(null);
        $scope.TPELineItem = $scope.TPELineItems[-1];
        $scope.LineItemsGrid = $("#LineItemsGrid").data("kendoGrid");
        $scope.LineItemsGrid.refresh();
        SetFocus('ChangeDate', 1000, 1);
    }

    $scope.addDocItem = function ($event) {
        $scope.DisableAllControls = false;
        $scope.DocCntrlsHandle(false);

        if ($event !== undefined)
            $event.preventDefault();

        bAddNewDocitem = true;
        $(".k-i-close.k-i-x").parent().click();
        $scope.onRemove();
        $("#hidVersionNum").val(null);

        $scope.DocItemDetailsRefresh();

        SetFocus('files', 1000, 1);
    }

    $scope.LineItemsGridOptions = function (dataItem) {
        LineItemsOptions.toolbar = [{ template: kendo.template($("#addLineItemTemplate").html()) }];
        LineItemsOptions.scrollable = false;
        LineItemsOptions.autoBind = true;
        LineItemsOptions.editable = false,
        LineItemsOptions.selectable = true;
        LineItemsOptions.dataBinding = function () {
            record = (this.dataSource.page() - 1) * this.dataSource.pageSize();
        };
        LineItemsOptions.change = function (e) {
            var selectedRows = this.select();
            var selectedDataItems = [];
            for (var i = 0; i < selectedRows.length; i++) {
                var dataItem = this.dataItem(selectedRows[i]);
                selectedDataItems.push(dataItem);
            }
            $scope.TPELineItem = selectedDataItems[0];
            oldAmount = selectedDataItems[0].ItemAmount;
            oldDesc = selectedDataItems[0].Description;
            var datepicker = $("#ChangeDate").data("kendoDatePicker");
            datepicker.value(kendo.toString(kendo.parseDate($scope.TPELineItem.TaskDate), 'MM/dd/yyyy'));
            $("#UTBMSCodeComboBox").data("kendoComboBox").value($scope.TPELineItem.UTBMSCodeId);
            $("#hidLISeq").val($scope.TPELineItem.LISEQ);
            $("#hidLineItemId").val($scope.TPELineItem.LineItemId);
            if ($scope.Mode !== "V") {
                $scope.LICntrlsHandle(false);
                $scope.DisableAllControls = false;
            }
            else {
                $scope.LICntrlsHandle(true);
                $scope.DisableAllControls = true;
            }
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

        };
        LineItemsOptions.columns = [
        { title: "Seq", template: "#= ++record #", width: 30 },
        { field: "TaskDate", title: $scope.Labels.ChangeDate, template: "#= kendo.toString(kendo.parseDate(TaskDate), 'MM/dd/yyyy') #" },
        { field: "ItemAmount", title: $scope.Labels.TotalAmount },
        { field: "UTBMSCodeId", hidden: true },
        { field: "UTBMSCode", title: $scope.Labels.UTBMSCode, minScreenWidth: mobileWidth },
        { field: "Description", title: $scope.Labels.Description2 }];

        return LineItemsOptions;
    };

    $scope.DocItemsGridOptions = function (dataItem) {
        DocItemsOptions.toolbar = [{ template: kendo.template($("#addDocItemTemplate").html()) }];
        DocItemsOptions.scrollable = false;
        DocItemsOptions.autoBind = true;
        DocItemsOptions.editable = false,
        DocItemsOptions.selectable = true;
        DocItemsOptions.dataBinding = function () {
            record = (this.dataSource.page() - 1) * this.dataSource.pageSize();
        };
        DocItemsOptions.change = function (e) {
            var selectedRows = this.select();
            var selectedDataItems = [];
            for (var i = 0; i < selectedRows.length; i++) {
                var dataItem = this.dataItem(selectedRows[i]);
                selectedDataItems.push(dataItem);
            }
            $scope.TPEDocDetail = selectedDataItems[0];
            var datepicker = $("#AuthorDate").data("kendoDatePicker");
            datepicker.value(kendo.toString(kendo.parseDate($scope.TPEDocDetail.authored_dt), 'MM/dd/yyyy'));
            $("#hidVersionNum").val($scope.TPEDocDetail.version_num);
            $("#hidDocmanFileDetailsId").val($scope.TPEDocDetail.docman_file_details_id);
            if ($scope.Mode !== "V")
                $scope.DocCntrlsHandle(false);
            else
                $scope.DocCntrlsHandle(true);
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

        };
        DocItemsOptions.columns = [
            { title: "Seq", template: "#= ++record #", width: 30 },
            { field: "detail_doc_name", title: $scope.Labels.Title1 },
            { field: "file_name", title: $scope.Labels.TPEFileName },
            { field: "authored_by", title: 'Author' },
            { field: "authored_dt", title: 'Author Date' }
        ];

        return DocItemsOptions;
    };


    $scope.SearchDirectory = function (company, catCode, boundId, boundLabel) {
        $scope.directoryCompany = company;
        $scope.directoryCategoryCode = catCode;
        $scope.boundId = boundId;
        $scope.boundLabel = boundLabel;

        $("#directoryWindow").html("");
        $scope.directoryWindow.unbind("activate");
        $scope.directoryWindow.refresh({
            url: "Views/Common/SearchDirectory/SearchDirectoryTemplate.htm"
        });

        $scope.directoryWindow.title($scope.Labels.DirectorySearchScreenTitle);
        $scope.directoryWindow.bind("activate", $scope.OpenDirectorySearch);

        $scope.directoryWindow.open().center();
    }

    $scope.OpenDirectorySearch = function () {
        searchDirScope = $scope.$new();
        $controller('SearchDirCtrl', {
            $scope: searchDirScope
        });
        searchDirScope.Open(true, $scope.directoryCategoryCode !== '');


        searchDirScope.$on('employee-assigned', function (event, employeeObj) {
            console.log("eventa");
            var mappedId = $parse($scope.boundId);
            var mappedLabel = $parse($scope.boundLabel);

            if ($scope.boundId !== '')
                mappedId.assign($scope, employeeObj.employeeId);

            if ($scope.boundLabel !== '') {
                if (employeeObj.employeeName.trim() === ',')
                    mappedLabel.assign($scope, employeeObj.companyName);
                else
                    mappedLabel.assign($scope, employeeObj.employeeName);
            }

            $("#Vendor").focus();
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

            $scope.directoryWindow.close();
        });
    }

    $scope.SearchMatter = function (boundId, boundName) {
        $scope.boundId = boundId;
        $scope.boundName = boundName;

        $("#MatterWindow").html("");
        $scope.MatterWindow.unbind("activate");
        $scope.MatterWindow.refresh({
            url: "Views/Common/SearchMatter/SearchMatterTemplate.htm"
        });

        $scope.MatterWindow.bind("activate", $scope.OpenMatterSearch);
        $scope.MatterWindow.title($scope.Labels.TPEMatterSearchTitle);
        $scope.MatterWindow.open().center();
    }

    $scope.OpenMatterSearch = function () {

        searchMatterScope = $scope.$new();
        $controller('SearchMatterCtrl', {
            $scope: searchMatterScope
        });

        searchMatterScope.Open();

        searchMatterScope.$on('matter-assigned', function (event, data) {
            console.log("Assign-Matter");
            var mappedId = $parse($scope.boundId);
            var mappedName = $parse($scope.boundName);

            if ($scope.boundId !== '')
                mappedId.assign($scope, data.MatterId);

            if ($scope.boundName !== '')
                mappedName.assign($scope, data.MatterName);

            $("#MatterName").focus();
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

            $scope.MatterWindow.close();

        });
    }

    $scope.setIdWhenNew = function (file) {
        if (file.id !== undefined)
            return;

        counter = counter - 1;
        file.id = counter;
    }

    var TPEDocValidator = $("#DocUpload1").kendoValidator({
        rules: {
            AuthorByRule: function (input) {
                var isValid = true;
                var authorByVal = $("#AuthorBy").val();
                if (input.is("[name=AuthorBy]") && $scope.RequiredFields.tabDocAuthorBy) {
                    if (typeof authorByVal == null || authorByVal == "")
                        isValid = false;
                }
                return isValid;
            },
            TitleRule: function (input) {
                var isValid = true;
                var titleVal = $("#Title").val();
                if (input.is("[name=Title]") && $scope.RequiredFields.tabDocTitle) {
                    if (typeof titleVal == null || titleVal == "")
                        isValid = false;
                }
                return isValid;
            },
            AuthorDateRule: function (input) {
                var isValid = true;
                var authorDateVal = $("#AuthorDate").val();
                if (input.is("[name=AuthorDate]") && $scope.RequiredFields.tabDocAuthorDate) {
                    if (typeof authorDateVal == null || authorDateVal == "")
                        isValid = false;
                }
                return isValid;
            },
            FileDescriptionRule: function (input) {
                var isValid = true;
                var fileDescriptionVal = $("#FileDescription").val();
                if (input.is("[name=FileDescription]") && $scope.RequiredFields.tabDocFileDesc) {
                    if (typeof fileDescriptionVal == null || fileDescriptionVal == "")
                        isValid = false;
                }
                return isValid;
            },
            KeywordsRule: function (input) {
                var isValid = true;
                var keywordsVal = $("#Keywords").val();
                if (input.is("[name=Keywords]") && $scope.RequiredFields.tabDocKeywords) {
                    if (typeof keywordsVal == null || keywordsVal == "")
                        isValid = false;
                }
                return isValid;
            }

        },
        messages: {
            TitleRule: $scope.Labels.TitleReq,
            AuthorDateRule: $scope.Labels.AuthorDateReq,
            AuthorByRule: $scope.Labels.AuthorByReq,
            KeywordsRule: $scope.Labels.KeywordsReq,
            FileDescriptionRule: $scope.Labels.FileDescriptionReq,
        }

    }).data("kendoValidator");

    $scope.onRemove = function (e) {
        $scope.TPEDocDetail = {};
        $("#FileDescription").val(null);
        $("#Title").val(null);
        $("#AuthorBy").val(null);
        $("#Keywords").val(null);
        $("#AuthorDate").data("kendoDatePicker").value(null);
        $scope.files = null;
        var filesUpl = $("#files").data("kendoUpload");
    }

    $scope.onError = function (e) {
    }

    $scope.onSelect = function (e) {
        $scope.filesizeinbytes = e.files[0].size;
        return CheckFileExtension(e);
    }

    $scope.onComplete = function (e) {
        e.sender.element.closest('.k-upload').find('.k-upload-status.k-upload-status-total').hide();
    }
    $scope.onProgress = function (e) {

    }
    $scope.onCancel = function (e) {

    }
    $scope.onSuccess = function (e) {
        e.size = 2000;
    }
    var message = "";

    $scope.onUpload = function (e) {
        var xhr = e.XMLHttpRequest;
        if (xhr) {
            xhr.addEventListener("readystatechange", function (e) {
                if (xhr.readyState == 1 /* OPENED */) {
                    CheckJWTExpirationAndIssueNewToken(); //LSS-7559
                    var userProfileData = localStorageService.get("userProfileData");
                    if (userProfileData !== undefined && userProfileData !== null)
                        xhr.setRequestHeader('Authorization', "Bearer " + userProfileData.Token);
                }
            });
        }
    }

    $scope.SaveUploadDoc = function () {

    }

    $scope.SaveAllTPEData = function () {
        var InvoiceAmt = 0;
        var LineItemAmountTotal = 0;
        var InvAmtMismatch = false;
        var SelectedYes;

        if ($scope.TPEBasicInfo != null) {
            $scope.MatterId = $scope.TPEBasicInfo.MatterId;
            InvoiceAmt = $scope.TPEBasicInfo.InvoiceAmount;
        }
        else {
            var tabstrip = $("#tabAddExpense").data("kendoTabStrip");
            var items = tabstrip.items();
            showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.BasicInfoMsg)
            return false;
        }

        var MinLimitTPEDocs = $.ajax({
            url: getValueMinLimitTPEDocsAPI,
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId,
                iMatterId: $scope.MatterId
            },
            dataType: "json",
            async: false,
        });

        if (($scope.TPEDocDetails != null) && ($scope.TPEDocDetails != undefined) && ($scope.TPEDocDetails.length > 0)) {
            for (var i = 0; i < $scope.TPEDocDetails.length; i++) {
                if ($scope.TPEDocDetails[i].docman_files_id == null) $scope.hasNewFilesAdded = "Y";
            }
        }

        for (var i = 0; i < $scope.TPELineItems.length; i++) {
            LineItemAmountTotal = LineItemAmountTotal + parseFloat($scope.TPELineItems[i].ItemAmount);
            if ($scope.TPELineItems[i].LineItemId == 0) $scope.HasNewLineItems = "Y";
        }

        if (MinLimitTPEDocs.responseText  != -1 && (parseFloat(MinLimitTPEDocs.responseText) < parseFloat(InvoiceAmt)) && $scope.hasNewFilesAdded == "N" && $scope.HasNewLineItems == "Y" && MarkAsPending === "N") {
            showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.MinLimitTPEMsg);
            return false;
        }
        else {
            $scope.TPEBasicInfo.Mismatch = 'N';
            if (parseFloat(InvoiceAmt) < parseFloat(LineItemAmountTotal) && MarkAsPending === "N") {
                $scope.TPEBasicInfo.Mismatch = 'Y';
                if (CompanyTypeCode === 'D' && _invoiceStatus === "SUBMITTED") {
                    bootbox.dialog({
                        message: $scope.Labels.TPEMismatchSGTMsg,
                        title: $scope.Labels.LegalSolutionsSuite,
                        buttons: {
                            Yes: {
                                label: "Yes",
                                callback: function () {
                                    SelectedYes = 'Yes';
                                    if ($scope.prevetDoubleClick == 'Y') {
                                        $scope.prevetDoubleClick = 'N';
                                        $scope.SaveTPEData($scope.TPEBasicInfo);
                                        setTimeout(function () {
                                            $scope.prevetDoubleClick = 'Y';
                                        }, 500);
                                    }
                                }
                            },
                            No: {
                                label: "No",
                                callback: function () {
                                    SelectedYes = 'No';
                                    return;
                                }
                            }
                        }
                    });
                }
                else {
                    bootbox.dialog({
                        message: $scope.Labels.TPEMismatchGTMsg,
                        title: $scope.Labels.LegalSolutionsSuite,
                        buttons: {
                            Yes: {
                                label: "Yes",
                                callback: function () {
                                    SelectedYes = 'Yes';
                                    if ($scope.prevetDoubleClick == 'Y') {
                                        $scope.prevetDoubleClick = 'N';
                                        $scope.SaveTPEData($scope.TPEBasicInfo);
                                        setTimeout(function () {
                                            $scope.prevetDoubleClick = 'Y';
                                        }, 500);
                                    }
                                }
                            },
                            No: {
                                label: "No",
                                callback: function () {
                                    SelectedYes = 'No';
                                    return;
                                }
                            }
                        }
                    });
                }
            }
            else {
                if (parseFloat(InvoiceAmt) > parseFloat(LineItemAmountTotal) && MarkAsPending === "N") {
                    $scope.TPEBasicInfo.Mismatch = 'Y';
                    if (CompanyTypeCode === 'D' && _invoiceStatus === "SUBMITTED") {
                        if (typeof $scope.Labels.TPEMismatchSLTMsg !== 'undefined') {
                            bootbox.dialog({
                                message: $scope.Labels.TPEMismatchSLTMsg,
                                title: $scope.Labels.LegalSolutionsSuite,
                                buttons: {
                                    Yes: {
                                        label: "Yes",
                                        callback: function () {
                                            SelectedYes = 'Yes';
                                            if ($scope.prevetDoubleClick == 'Y') {
                                                $scope.prevetDoubleClick = 'N';
                                                $scope.SaveTPEData($scope.TPEBasicInfo);
                                                setTimeout(function () {
                                                    $scope.prevetDoubleClick = 'Y';
                                                }, 500);
                                            }
                                        }
                                    },
                                    No: {
                                        label: "No",
                                        callback: function () {
                                            SelectedYes = 'No';
                                            return;
                                        }
                                    }
                                }
                            });
                        }
                    }
                    else {
                        bootbox.dialog({
                            message: $scope.Labels.TPEMismatchLTMsg,
                            title: $scope.Labels.LegalSolutionsSuite,
                            buttons: {
                                Yes: {
                                    label: "Yes",
                                    callback: function () {
                                        SelectedYes = 'Yes';
                                        if ($scope.prevetDoubleClick == 'Y') {
                                            $scope.prevetDoubleClick = 'N';
                                            $scope.SaveTPEData($scope.TPEBasicInfo);
                                            setTimeout(function () {
                                                $scope.prevetDoubleClick = 'Y';
                                            }, 500);
                                        }
                                    }
                                },
                                No: {
                                    label: "No",
                                    callback: function () {
                                        SelectedYes = 'No';
                                        return;
                                    }
                                }
                            }
                        });
                    }
                }
            }

            if ($scope.TPEBasicInfo.Mismatch === 'N') {
                $scope.SaveTPEData($scope.TPEBasicInfo);
            }
        }
    }

    $scope.DuplicateValidation = function (tpeBinfo) {
        $scope.TPEBasicInfo = tpeBinfo;

        var DupTPEFlag = $.ajax({
            url: chkDuplicateTPEAPI,
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId,
                iMatterId: $scope.TPEBasicInfo.MatterId,
                iVendorId: $scope.TPEBasicInfo.VendorId,
                dInvoicAmt: $scope.TPEBasicInfo.InvoiceAmount,
                sVendorInvNum: $scope.TPEBasicInfo.VendorInvoiceNumber == undefined ? "" : $scope.TPEBasicInfo.VendorInvoiceNumber,
                iExpenseId: _expenseId
            },
            dataType: "json",
            async: false,
            success: function (result) {

                if (result !== null && result.length >= 1) {
                    $scope.TPEBasicInfo.DuplicateRec = result[0].DuplicateRec;
                    $scope.DuplicateFlag = result[0].DuplicateRec;
                }
                result;
            },
            error: function (result) {
                options.error(result);
            }
        });
        
        if (DupTPEFlag != -1 && DupTPEFlag.responseJSON[0].DuplicateRec === 'Y' && _invoiceStatus !== "SUBMITTED") {
            $("#DupInvWindow").html("");
            $scope.DupInvWindow.unbind("activate");
            $scope.DupInvWindow.refresh({
                url: "Views/Invoice/AddExpense/DuplicateExpense.htm"
            });

            $scope.DupInvWindow.bind("activate", $scope.OpenDupExpense);
            $scope.DupInvWindow.title($scope.Labels.DuplicateInvoiceTitle);
            $scope.DupInvWindow.open().center();
            return false;
        }
        else {
            return true;
        }
    }

    $scope.OpenDupExpense = function () {
        duplicateExpenseScope.Open($scope.TPEBasicInfo);
    }

    duplicateExpenseScope.$on('duplicate-assigned', function (event, data) {
        $scope.TPEBasicInfo.DuplicateRec = data.DuplicateRec;
        $scope.TPEBasicInfo.Notes = data.Notes;
        $scope.DuplicateFlag = 'Y';
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

        $scope.DupInvWindow.close();
        $scope.SaveTPEData($scope.TPEBasicInfo);
    });

    $scope.SaveTPEData = function (tpeBinfo) {

        $scope.TPEBasicInfo = tpeBinfo;
        var AllowSubmission = localStorageService.get("AllowDuplicateSubmission") != null ? localStorageService.get("AllowDuplicateSubmission") : "N";

        if (AllowSubmission != "Y") {
            if ($scope.DuplicateValidation($scope.TPEBasicInfo) === false) {
                return false;
            }
        }
        localStorageService.add("AllowDuplicateSubmission", "N");

        if (CompanyTypeCode === 'D' && $scope.TPEBasicInfo.Mismatch === 'N' && MarkAsPending === "N") {
            //Check for approval authority
            var HasApprovalAuthority;
            var emailInd;
            var ReturnValue = true;
            $.ajax({
                url: getApprovalAmountInfoForTPEAPI,
                data: {
                    iEnvId: localStorageService.get("userProfileData").EnvId,
                    iEmpId: localStorageService.get("userProfileData").EmployeeId,
                    MatterId: $scope.MatterId,
                    InvAmount: $scope.TPEBasicInfo.InvoiceAmount
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    HasApprovalAuthority = result.split("~")[0];
                    emailInd = result.split("~")[1];
                },
                error: function (result) {
                }
            });

            if (HasApprovalAuthority === "0") {
                if (emailInd == "Y") {

                    $.ajax({
                        url: GetClaimSupManagerEmailAddAPI,
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            matterId: $scope.MatterId
                        },
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            localStorageService.add("ApprovarToAddress", result);
                        },
                        error: function (result) {
                        }
                    });
                    localStorageService.add("TPEApprover", "Yes");
                    localStorageService.add("SelectedMatterId", $scope.MatterId);
                    var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/CompleteApproval.html?POPUP=true";
                    commonLssService.showInModalWindow($("#Approverdialog"), $scope.Approverdialog, "Approval Request", _url, $(window).width() - 620 + "px", $(window).height() - 125 + "px", null, UpdateTPEExpense);
                    return;
                }
                else {
                    bootbox.dialog({
                        closeButton: false,
                        message: "You have insufficient authority to approve the payment for matter " + $scope.MatterId,
                        title: $scope.Labels.LegalSolutionsSuite,
                        buttons: {
                            Yes: {
                                label: "OK",
                                callback: function () {
                                    _ApprovalLimit = "N";
                                    UpdateTPEExpense();
                                }
                            }
                        }
                    });
                    return;
                }
            }
            else {
                _ApprovalLimit = "Y";
                UpdateTPEExpense();
            }
        }
        else
            UpdateTPEExpense();

    }

    function UpdateTPEExpense() {
        kendo.ui.progress(window.parent.$("#dialog"), true);

        if ($scope.TPEDocDetails.length > 0) {
            var newItemsCount = 0
            var newItems = $.grep($scope.TPEDocDetails, function (e) { return !e.docman_file_details_id; });
            if (newItems && newItems.length > 0) {
                newItemsCount = newItems.length;
            }

            var ind = -1;
            var docman_name = '';
            if (!$scope.TPEDocDetails[0].docman_file_details_id) {
                docman_name = $scope.TPEDocDetails[0].detail_doc_name + Math.round(new Date() / 1000);
            } else {
                docman_name = $scope.TPEDocDetails[0].docman_name;
            }

            for (var i = 0; i < $scope.TPEDocDetails.length; i++) {
                if (!$scope.TPEDocDetails[i].docman_file_details_id) {
                    ind = ind + 1;
                    $http.post(InsertDocForTPEAPI, formData,
                    {
                        withCredentials: false,
                        headers: { 'Content-Type': undefined },
                        transformRequest: angular.identity,
                        params: {
                            index: ind, iMatterId: $scope.TPEBasicInfo.MatterId, sDocName: docman_name, sDetailsDocName: $scope.TPEDocDetails[i].detail_doc_name, sFileName: $scope.TPEDocDetails[i].file_name, sAuthorName: $scope.TPEDocDetails[i].authored_by,
                            sFileDesc: $scope.TPEDocDetails[i].file_description, sFileKeywords: $scope.TPEDocDetails[i].Keywords, iUserId: localStorageService.get("userProfileData").EmployeeId,
                            sContent_Type: $scope.TPEDocDetails[i].fileContentType, iContent_Length: $scope.TPEDocDetails[i].fileContentLength, iDoc_Type_ID: 1, sAUTHORED_DT: $scope.TPEDocDetails[i].authored_dt,
                            sFile_Ext: $scope.TPEDocDetails[i].fileExtension
                        }
                    })
                    .success(function (result) {

                        if (result != '') {
                            var Ids = result.split(";");
                            if (Ids[0] == (newItemsCount - 1)) {
                                UpdateTPEExpenseFinal(Ids[1]);
                            }
                        }
                    })
                    .error(function (result) {

                        kendo.ui.progress(window.parent.$("#dialog"), false);

                        if (result.responseText === undefined)
                            showLssNotification('', result.Message, 'warning');
                        else
                            showLssNotification('', result.responseText, 'warning');
                    });
                }
            }
            if (newItems.length < 1)
                UpdateTPEExpenseFinal(0);
        } else {
            UpdateTPEExpenseFinal(0);
        }
    }

    $scope.btnSaveForLater_Click = function () {
        MarkAsPending = "Y";
        if ($scope.prevetDoubleClick == 'Y') {
            $scope.prevetDoubleClick = 'N';
            $scope.SaveThirdPartyExpense();
            setTimeout(function () {
                $scope.prevetDoubleClick = 'Y';
            }, 500);
        }
    };

    function UpdateTPEExpenseFinal(docFileDetailsId) {

        if (typeof $scope.TPEBasicInfo.DocmanFileDetailsId === 'undefined') {
            $scope.TPEBasicInfo.DocmanFileDetailsId = 0;
        }

        if (docFileDetailsId !== 0) {
            $scope.TPEBasicInfo.DocmanFileDetailsId = docFileDetailsId;
        }

        if (MarkAsPending === "Y" && CompanyTypeCode === "L") {
            $scope.TPEBasicInfo.Mismatch = 'Y';
        }

        $http.post(UpdateTPEFinalAPI, formData,
        {
            withCredentials: false,
            headers: {
                'Content-Type': undefined
            },
            transformRequest: angular.identity,
            params: {
                iMatterId: $scope.TPEBasicInfo.MatterId, iEmpid: localStorageService.get("userProfileData").EmployeeId, docmanFileDetailsId: $scope.TPEBasicInfo.DocmanFileDetailsId, sUserGrpCode: 'UU', sLineItemsString: lineItemsString,
                basicInfo: angular.toJson($scope.TPEBasicInfo), CompanyTypeCode: CompanyTypeCode, ApprovalLimit: _ApprovalLimit
            }
        })
        .success(function (result) {

            kendo.ui.progress(window.parent.$("#dialog"), false);
            if (result != '') {
                bootbox.dialog({
                    closeButton: false,
                    message: result,
                    title: $scope.Labels.LegalSolutionsSuite,
                    buttons: {
                        Yes: {
                            label: "OK",
                            callback: function () {
                                window.parent.$("#dialog").data("kendoWindow").close();
                            }
                        }
                    }

                });
            }
            else {
                window.parent.$("#dialog").data("kendoWindow").close();
            }
        })
        .error(function (result) {
        kendo.ui.progress(window.parent.$("#dialog"), false);
        if (result.responseText === undefined)
            showLssNotification('', result.Message, 'warning');
            else
            showLssNotification('', result.responseText, 'warning');
        });
    }

    $scope.setFiles = function (element) {
        $scope.$apply(function (scope) {
            // Turn the FileList object into an Array
            $scope.files1 = []
            for (var i = 0; i < element.files.length; i++) {
                $scope.files1.push(element.files[i])
            }
            formData.append("file", $scope.files1[0]);
        });
    };

    function setFilesPro(e) {
        $scope.files = null;
        $scope.files = []
        for (var i = 0; i < e.files.length; i++) {
            $scope.files.push(e.files[i])
            if (($scope.files[i].size / 1024) / 1024 > 1) {
                $scope.files[0].size = (($scope.files[i].size / 1024) / 1024).toFixed(2) + " MB";
            }
            else if ($scope.files[i].size > 1000) {
                $scope.files[i].size = ($scope.files[i].size * 0.001).toFixed(2) + " KB"
            }
            else
                $scope.files[i].size = $scope.files[i].size + " bytes"
        }

    };

    function CheckFileExtension(e) {
        var _fileextension = $.ajax({
            url: getFileExtensionAPI,
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId
            },
            async: false,
        }).responseText;

        if (JSON.parse(_fileextension).length > 0)
            FileFilter = _fileextension;
        var isValid = true;
        var files = e.files;
        if (files !== null) {
            var extension = files[0].extension;
            var FileSize = 10;
            if (Math.round((files[0].size / 1024) / 1024) > FileSize) {
                var tabstrip = $("#tabAddExpense").data("kendoTabStrip");
                var items = tabstrip.items();
                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.TotalMaxFileMsg)
                e.preventDefault();
                isValid = false;
            }
            if (FileFilter.indexOf(e.files[0].extension.toLowerCase()) == -1) {
                message = message + "\u2022" + " " + e.files[0].name + " " + '- Invalid File<br />'
                setTimeout(function () {
                    showLssNotification('', message, 'warning');
                }, 500);

                e.preventDefault();
                isValid = false;
            }
        }
        isFileSelected = true;
        setFilesPro(e);
        $scope.FileIcon = addExtensionClass(extension);
        return isValid;
    }

    $scope.openTPEDoc = function (docFileId, $event) {
        if ($scope.TPEBasicInfo != null) {
            $scope.MatterId = $scope.TPEBasicInfo.MatterId;
        }
        $event.preventDefault();
        $http({
            method: 'GET',
            cache: false,
            url: "" + openTPEDocumentAPI + "?iEnvId=" + localStorageService.get("userProfileData").EnvId + "&docID=" + docFileId + "&iMatId=" + $scope.MatterId + "&sDocTypeCode=UU",
            responseType: 'arraybuffer',
            headers: {
                'Content-Type': 'application/json; charset=utf-8'
            }
        }).success(function (data, status, headers) {
            var octetStreamMime = 'application/octet-stream';
            var success = false;
            // Get the headers
            headers = headers();
            var info = headers['content-type'].split("|");
            var strFileName = headers.filename;
            var filename = strFileName || 'download.bin';
            var contentType = info[1] || octetStreamMime;

            try {
                console.log(filename);
                // Try using msSaveBlob if supported
                console.log("Trying saveBlob method ...");
                var blob = new Blob([data], { type: contentType });
                if (navigator.msSaveBlob)
                    navigator.msSaveBlob(blob, filename);
                else {
                    // Try using other saveBlob implementations, if available
                    var saveBlob = navigator.webkitSaveBlob || navigator.mozSaveBlob || navigator.saveBlob;
                    if (saveBlob === undefined) throw "Not supported";
                    saveBlob(blob, filename);
                }
                console.log("saveBlob succeeded");
                success = true;
            } catch (ex) {
                console.log("saveBlob method failed with the following exception:");
                console.log(ex);
            }

            if (!success) {
                // Get the blob url creator
                var urlCreator = window.URL || window.webkitURL || window.mozURL || window.msURL;
                if (urlCreator) {
                    // Try to use a download link
                    var link = document.createElement('a');
                    if ('download' in link) {
                        try {
                            console.log("Trying download link method with simulated click ...");
                            var blob = new Blob([data], { type: contentType });
                            var url = urlCreator.createObjectURL(blob);
                            link.setAttribute('href', url);
                            link.setAttribute("download", filename);
                            var event = document.createEvent('MouseEvents');
                            event.initMouseEvent('click', true, true, window, 1, 0, 0, 0, 0, false, false, false, false, 0, null);
                            link.dispatchEvent(event);
                            console.log("Download link method with simulated click succeeded");
                            success = true;

                        } catch (ex) {
                            console.log("Download link method with simulated click failed with the following exception:");
                            console.log(ex);
                        }
                    }

                    if (!success) {
                        try {
                            console.log("Trying download link method with window.location ...");
                            var blob = new Blob([data], { type: octetStreamMime });
                            var url = urlCreator.createObjectURL(blob);
                            window.location = url;
                            console.log("Download link method with window.location succeeded");
                            success = true;
                        } catch (ex) {
                            console.log("Download link method with window.location failed with the following exception:");
                            console.log(ex);
                        }
                    }

                }
            }

            if (!success) {
                console.log("No methods worked for saving the arraybuffer, using last resort window.open");
                window.open(httpPath, '_blank', '');
            }

        }).error(function (data, status) {
            console.log("Request failed with status: " + status);
        });
    }

    function addExtensionClass(extension) {
        switch (extension.toLowerCase()) {
            case '.jpg':
            case '.img':
            case '.png':
            case '.gif':
                return "img-file";
            case '.doc':
            case '.docx':
                return "doc-file";
            case '.ppt':
            case '.pptx':
                return "ppt-file";
            case '.xls':
            case '.xlsx':
                return "xls-file";
            case '.pdf':
                return "pdf-file";
            case '.zip':
            case '.rar':
                return "zip-file";
            default:
                return "default-file";
        }
    }

    if ($scope.Mode === "V") {
        $scope.DisableAllControls = true;
        $("#files").prop("disabled", true);
        $("#Description").prop("disabled", true).addClass("k-state-disabled");
        $("#Notes").prop("disabled", true).addClass("k-state-disabled");
        $("#FileDescription").prop("disabled", true).addClass("k-state-disabled");
    }
    else {
        $("#files").prop("disabled", false);
        $("#Description").prop("disabled", false).removeClass("k-state-disabled");
        $("#Notes").prop("disabled", false).removeClass("k-state-disabled");
        $("#FileDescription").prop("disabled", false).removeClass("k-state-disabled");
    }

    if ($scope.Mode !== "I") {
        $("#MatterName").prop("disabled", true);
        $("#btnMatterSelect").prop("disabled", true);
        $("#Vendor").prop("disabled", true);
        $("#btnVendorSelect").prop("disabled", true);
    }
    else {
        $("#MatterName").prop("disabled", false);
        $("#btnMatterSelect").prop("disabled", false);
        $("#Vendor").prop("disabled", false);
        $("#btnVendorSelect").prop("disabled", false);
    }

    if ($scope.Mode === "U" && CompanyTypeCode === "D") {
        $scope.ShowExpenseReserve = true;
    }


    $scope.DisplayReserveInfo = function () {
        $scope.TaskCodes = '';
        $.each($scope.TPELineItems, function (index, item) {
            $scope.TaskCodes = $scope.TaskCodes + item.UTBMSCode + ',';
        });

        $.ajax({
            url: checkPaymentTypeCdExistsTPEAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                expenseId: _expenseId + ',' + $scope.TaskCodes,
            },
            dataType: "json",
            async: false,
            cache: false,
            success: function (result) {
                $scope.isExistsPaymentTypeCd = result;
            }
        });

        if ($scope.isExistsPaymentTypeCd) {

            $.ajax({
                url: getTPEExpenseReserveAPI,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    expenseId: _expenseId + ',' + $scope.TaskCodes,
                },
                dataType: "json",
                async: false,
                cache: false,
                success: function (result) {
                    $scope.TPEexpenseReserveXML = result;
                }
            });

            if ($scope.TPEexpenseReserveXML.split("#")[0] == "ERROR") {
                showLssNotification('Info', $scope.TPEexpenseReserveXML.split("#")[1], 'error');
            }
            else if ($scope.TPEexpenseReserveXML.split("#")[0] == "OFF") {
                showLssNotification('', "Data Exchange for Third Party Expense reserve is not configured. This info. will not be displayed.", 'warning');
            }
            else {
                localStorageService.add("TPEExpenseReserve", ($scope.TPEexpenseReserveXML.replace(/['"]+/g, "'")));
                localStorageService.add("ExpenseDX", _expenseId);
                localStorageService.add("ThirdPartyExpense", true);
                var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/ExpenseReserve.htm?POPUP=true";
                commonLssService.showInModalWindow($("#ReserveDialog"), $scope.ReserveDialog, "Expense Reserve", _url, $(window).width() - 100 + "px", $(window).height() - 100 + "px", null, $scope.onExpenseReserveClose);

            }
        }
        else {
            showLssNotification('', "This expense could not be processed due to UTBMS code discrepancy.", 'Error');
        }
    }

    $scope.onExpenseReserveClose = function () {
        if ($("#ReserveDialog") !== undefined && $("#ReserveDialog").data("kendoWindow")) {
            var dialog = $("#ReserveDialog").data("kendoWindow");
            dialog.destroy();
            $("<div id='ReserveDialog'></div>").insertAfter("#DupDialog");
        }
    }

    //Function for Print
    $scope.Print = function () {
        if ($scope.TPEBasicInfo !== null) {
            PrintTPEInvoice($scope.TPEBasicInfo);
        }
    };

    function PrintTPEInvoice(data) {
        var printWindow = window.open('TPE Print', 'TPE Print', 'menubar=0,location=0,status=1,scrollbars=1,left=250,height=650,width=700');
        printWindow.document.write('<html><head><title></title>');
        printWindow.document.write('</head><body >');
        PrintInvoiceSummary(data, printWindow);
        PrintDocumentDetails(printWindow);
        PrintLineItemDetails(printWindow);

        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.print();
    }

    function PrintInvoiceSummary(data, printWindow) {
        var body = printWindow.document.body,
        tbl = printWindow.document.createElement('table');
        tbl.style.width = '100%';

        tr = tbl.insertRow();
        tr.setAttribute('style', 'font-size:20px;font-weight:bold;text-align: center;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.setAttribute('colspan', '16');
        td.appendChild(printWindow.document.createTextNode('Third Party Expenses Summary'));

        tr = tbl.insertRow();
        td = tr.insertCell();
        td.appendChild(printWindow.document.createElement("HR"));
        td.setAttribute('colspan', '17');

        tr = tbl.insertRow();
        td = tr.insertCell();
        td.appendChild(printWindow.document.createElement("BR"));
        td.setAttribute('colspan', '16');

        tr = tbl.insertRow();
        tr.setAttribute('style', 'font-size:16px;font-weight:bold;text-align: left;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.setAttribute('colspan', '16');
        td.appendChild(printWindow.document.createTextNode($scope.Labels.TPEInvoiceSummary));

        tr = tbl.insertRow();
        td = tr.insertCell();
        td.appendChild(printWindow.document.createElement("BR"));
        td.setAttribute('colspan', '16');

        tr = tbl.insertRow();
        tr.setAttribute('style', 'font-size:10px;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode($scope.Labels.TPEMatterId));
        td.setAttribute('colspan', '2');
        td.style.fontWeight = 'bold';

        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode(data.MatterId));
        td.setAttribute('colspan', '6');
        td.style.textAlign = 'left';

        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode($scope.Labels.TPEMatterName + ':'));
        td.setAttribute('colspan', '2');
        td.style.fontWeight = 'bold';

        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode(data.MatterName));
        td.setAttribute('colspan', '6');
        td.style.textAlign = 'left';

        tr = tbl.insertRow();
        tr.setAttribute('style', 'font-size:10px;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode($scope.Labels.TPEInvNo + ':'));
        td.setAttribute('colspan', '2');
        td.style.fontWeight = 'bold';

        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode($scope.Labels.TPESharedPct + ':'));
        td.setAttribute('colspan', '2');
        td.style.fontWeight = 'bold';

        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode(data.SharedPct));
        td.setAttribute('colspan', '6');
        td.style.textAlign = 'left';

        tr = tbl.insertRow();
        tr.setAttribute('style', 'font-size:10px;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');

        td = tr.insertCell();
        if (typeof data.VendorInvoiceNumber !== 'undefined') {
            td.appendChild(printWindow.document.createTextNode(data.VendorInvoiceNumber));
        } else {
            td.appendChild(printWindow.document.createTextNode(''));
        }
        td.setAttribute('colspan', '6');
        td.style.textAlign = 'left';

        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode($scope.Labels.TPEInvDate + ':'));
        td.setAttribute('colspan', '2');
        td.style.fontWeight = 'bold';

        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode(data.InvoiceDate));
        td.setAttribute('colspan', '6');
        td.style.textAlign = 'left';

        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode($scope.Labels.TPEInvAmount + ':'));
        td.setAttribute('colspan', '2');
        td.style.fontWeight = 'bold';

        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode(data.InvoiceAmount));
        td.setAttribute('colspan', '6');
        td.style.textAlign = 'left';

        tr = tbl.insertRow();
        tr.setAttribute('style', 'font-size:10px;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode($scope.Labels.Vendor + ':'));
        td.setAttribute('colspan', '2');
        td.style.fontWeight = 'bold';

        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode(data.VendorName));
        td.setAttribute('colspan', '6');
        td.style.textAlign = 'left';

        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode($scope.Labels.TPEPayableAmt + ':'));
        td.setAttribute('colspan', '2');
        td.style.fontWeight = 'bold';

        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode(data.PayableAmount));
        td.setAttribute('colspan', '6');
        td.style.textAlign = 'left';

        tr = tbl.insertRow();

        td = tr.insertCell();
        td.setAttribute('colspan', '16');
        tr = tbl.insertRow();
        td = tr.insertCell();
        td.appendChild(printWindow.document.createElement("BR"));
        td.setAttribute('colspan', '16');

        body.appendChild(tbl);
        return tbl.outerHTML;
    }

    function PrintDocumentDetails(printWindow) {
        var body = printWindow.document.body,
        tbl = printWindow.document.createElement('table');
        tbl.style.width = '100%';

        tbl.style.borderCollapse = 'collapse';

        tr = tbl.insertRow();
        tr.setAttribute('style', 'font-size:16px;font-weight:bold;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.setAttribute('colspan', '16');
        td.appendChild(printWindow.document.createTextNode($scope.Labels.TPEDocDetails));

        tr = tbl.insertRow();
        td = tr.insertCell();
        td.appendChild(printWindow.document.createElement("BR"));
        td.setAttribute('colspan', '16');

        tr = tbl.insertRow();
        tr.style.border = '1px solid black';
        tr.setAttribute('style', 'font-size:10px;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode($scope.Labels.Title1));
        td.setAttribute('colspan', '5');
        td.style.fontWeight = 'bold';
        td.style.border = '1px solid black';

        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode($scope.Labels.TPEFileName));
        td.setAttribute('colspan', '5');
        td.style.fontWeight = 'bold';
        td.style.border = '1px solid black';

        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode($scope.Labels.Description));
        td.setAttribute('colspan', '6');
        td.style.fontWeight = 'bold';
        td.style.border = '1px solid black';

        var DocLength = 0;
        if (typeof $scope.TPEDocDetails !== 'undefined') {
            if (typeof $scope.TPEDocDetails.length === 'undefined') {
                if (typeof $scope.TPEDocDetails.file_name === 'undefined') {
                    DocLength = 0;
                } else {
                    DocLength = 1;
                }
            }
            else
                DocLength = $scope.TPEDocDetails.length;
        }

        for (var i = 0; i < DocLength; i++) {
            var dataItem = $scope.TPEDocDetails[i];
            tr = tbl.insertRow();
            tr.style.border = '1px solid black';
            tr.setAttribute('style', 'font-size:10px;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
            td = tr.insertCell();
            td.appendChild(printWindow.document.createTextNode(dataItem.detail_doc_name));
            td.setAttribute('colspan', '5');
            td.style.border = '1px solid black';

            td = tr.insertCell();
            td.appendChild(printWindow.document.createTextNode(dataItem.file_name));
            td.setAttribute('colspan', '5');
            td.style.border = '1px solid black';

            td = tr.insertCell();
            td.appendChild(printWindow.document.createTextNode(dataItem.file_description));
            td.setAttribute('colspan', '6');
            td.style.border = '1px solid black';
        }
        tr = tbl.insertRow();
        td = tr.insertCell();
        td.appendChild(printWindow.document.createElement("BR"));
        td.setAttribute('colspan', '16');

        body.appendChild(tbl);
        return tbl.outerHTML;
    }

    function PrintLineItemDetails(printWindow) {
        var body = printWindow.document.body,
        tbl = printWindow.document.createElement('table');
        tbl.style.width = '100%';

        tbl.style.borderCollapse = 'collapse';

        tr = tbl.insertRow();
        tr.setAttribute('style', 'font-size:16px;font-weight:bold;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.setAttribute('colspan', '16');
        td.appendChild(printWindow.document.createTextNode($scope.Labels.TPELIDetails));

        tr = tbl.insertRow();
        td = tr.insertCell();
        td.appendChild(printWindow.document.createElement("BR"));
        td.setAttribute('colspan', '16');

        tr = tbl.insertRow();
        tr.style.border = '1px solid black';
        tr.setAttribute('style', 'font-size:10px;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode($scope.Labels.Date));
        td.setAttribute('colspan', '4');
        td.style.fontWeight = 'bold';
        td.style.border = '1px solid black';

        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode($scope.Labels.UTBMSCode));
        td.setAttribute('colspan', '4');
        td.style.fontWeight = 'bold';
        td.style.border = '1px solid black';

        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode($scope.Labels.Description));
        td.setAttribute('colspan', '4');
        td.style.fontWeight = 'bold';
        td.style.border = '1px solid black';

        td = tr.insertCell();
        td.appendChild(printWindow.document.createTextNode($scope.Labels.Amount));
        td.setAttribute('colspan', '4');
        td.style.fontWeight = 'bold';
        td.style.border = '1px solid black';
        var LineItemLength = 0;
        if ($scope.TPELineItems != null) LineItemLength = $scope.TPELineItems.length;
        for (var i = 0; i < LineItemLength; i++) {
            var dataItem = $scope.TPELineItems[i];
            tr = tbl.insertRow();
            tr.style.border = '1px solid black';
            tr.setAttribute('style', 'font-size:10px;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
            td = tr.insertCell();
            td.appendChild(printWindow.document.createTextNode(dataItem.TaskDate));
            td.setAttribute('colspan', '4');
            td.style.border = '1px solid black';

            td = tr.insertCell();
            td.appendChild(printWindow.document.createTextNode(dataItem.UTBMSCode));
            td.setAttribute('colspan', '4');
            td.style.border = '1px solid black';

            td = tr.insertCell();
            td.appendChild(printWindow.document.createTextNode(dataItem.Description));
            td.setAttribute('colspan', '4');
            td.style.border = '1px solid black';

            td = tr.insertCell();
            td.appendChild(printWindow.document.createTextNode(dataItem.ItemAmount));
            td.setAttribute('colspan', '4');
            td.style.border = '1px solid black';

        }
        tr = tbl.insertRow();
        td = tr.insertCell();
        td.appendChild(printWindow.document.createElement("BR"));
        td.setAttribute('colspan', '16');

        tr = tbl.insertRow();
        td = tr.insertCell();
        td.appendChild(printWindow.document.createElement("HR"));
        td.setAttribute('colspan', '17');

        body.appendChild(tbl);
        return tbl.outerHTML;

    }

    $(document).ready(function () {
        setTimeout(function () {
            if (_invoiceStatus === "SUBMITTED" && CompanyTypeCode === "D") {
                var tabstrip2 = $("#tabAddExpense").data("kendoTabStrip");
                if (tabstrip2 !== null && tabstrip2 !== undefined) {
                    tabstrip2.activateTab($("#Verify"));
                    $scope.getselectedtab("Verify");
                    $("#btnBack1").show();
                    $("#btnFinish1").show();
                    $("#btnContinue1").hide();
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                }
            }
        });
    });

}]);
