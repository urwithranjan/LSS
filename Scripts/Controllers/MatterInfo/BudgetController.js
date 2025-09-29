angular.module("lssMvcApp", [])
lssMvcApp.controllerProvider.register("BudgetCtrl", ['$scope', '$http', '$timeout', 'commonLssService', '$route', '$templateCache', '$filter', function ($scope, $http, $timeout, commonLssService, $route, $templateCache, $filter) {
    updateTokens();

    $scope.ScrollBeforePopMsgX = 0;
    $scope.ScrollBeforePopMsgY = 0;
    commonLssService.setTitle("Budget");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmBudget) != 'undefined')
            confirmLeavePage(event, $scope.frmBudget.$dirty, commonLssService.getTarget())
    });
    //Local storage Variable
    var Env = localStorageService.get("userProfileData").EnvId;
    var MatterId = localStorageService.get("_matterId");
    var firmName = localStorageService.get("_firmName");
    var CompanyTypeCode = localStorageService.get("userProfileData").CompanyTypeCode;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var LFEmail = localStorageService.get("userProfileData").UserEmail;
    var matterName = localStorageService.get("MatterName");
    var claimNumber = localStorageService.get("ClaimNumber");
    var claimNumberFlag = localStorageService.get("ASTERISK_CLAIM_NO_EMAIL_SUBJECT");
    var MatterStatus = localStorageService.get("_matterstatus");
    var NotesInd;
    var Description;
    var saveAmount = 0;
    var saveDate = 0;
    var saveStatus = 0;

    //Global Variable
    var parentId;
    var parentIdFee;
    var parentIdExp;
    var val = -2;
    var Level;
    var storedata;
    var storelevel;
    var pid = 0;
    var pLevel;
    var pDate;
    var data; //variable for storing kendo grid data on load
    var length = 0; //variable for storing count of kendo grid data on load
    var buttonId; //buttonId from Division side for button status
    var reviewedBy;
    var flag;
    var globalUpdateId = [];
    var globalUpdateFeeId = [];
    var globalUpdateExpId = [];
    var childcount = 0; //variable for storing child count of parent node
    var Totalamount = 0; //variable for storing total child amount of parent node
    var budgetObj; //variable for storing all changed/updated data of nodes
    var BudgetSaveUrl;
    var button = false; //variable to check if submit button is clicked
    var BudgetRevStatus = ""; //Variable for storing division side reviewd status(Consult/Agree)
    var BudgetSubStatus = ""; //Variable for storing division side submission status(Being Prepared/Reviewed)
    var BudgetData; //variable for storing budget data on page load after ajax call(Fee/Expense and total amount)
    var BudgetInvoiceData; //variable for storing budget Invoice data on page load after ajax call(Fee/Expense and total amount)
    var taskId = 0; // variable for storing taskid on button click

    //Task Fee Grid Variables
    var taskGridId = 0;
    var taskGridHours = "";
    var taskGridBlendedrate = "";
    var budgetTaskObj;
    var tasklength;
    var taskdata;
    var parid;

    //Budget Notification Indicator
    var BudgetLevelCd;
    var BudgetNotificationInd;
    var EmailInd;
    var ThresholdPercent;

    $scope.hideLoading = true;
    $scope.PrevColumn;
    $scope.BudgetShow = true; //Variable to show different screens based on budget required indicator
    $scope.Showbutton = true; //variable for save and submit  button
    $scope.Showconsultbutton = false;//variable for showing consult button
    $scope.Showversionbutton = false;//variable for version  button
    $scope.Shownotificationbutton = false;
    $scope.BudgetStaffStatus = false;
    $scope.BudgetHide = false;
    $scope.BudgetLabelShow = true;
    $scope.MatterHasCompanyBudget = false;
    $scope.ShowUploadDocument = false;
    $scope.files = [];
    $scope.IsSaveDocMgmtEnable = true;
    $scope.DisplayWarning = false;
    $scope.HideIfNotSubmitted = false;
    $scope.IsICARAPPROVALFORBUDGETIND = false;
    $scope.AutoBudgetApprovalIND = false;
    $scope.ShowBudgetDocList = false;//variable for showing Budget document list
    $scope.ShowBudgetTypeInd = false;
    var latestDocInfo;
    var submittedStatus;
    var reviewedStatus;
    var currentDate = new Date();
    var day = currentDate.getDate();
    var month = currentDate.getMonth() + 1;
    var year = currentDate.getFullYear();
    var date = month + "/" + day + "/" + year;
    var TotalBudgetAmount = 0;
    var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
    if (systemParentCoOptions[0].ICARAPPROVALFORBUDGETIND == "Y") $scope.IsICARAPPROVALFORBUDGETIND = true;
    $scope.ManagerThresholdBudget = systemParentCoOptions[0].SetManagerThreholdAmount;
    if (systemParentCoOptions[0].AutoBudgetApprovalIND == "Y") $scope.AutoBudgetApprovalIND = true;
    $scope.AutoBudgetApprovalAmount = systemParentCoOptions[0].AutoBudgetApprovalAmount;
    if (systemParentCoOptions[0].ShowBudgetDocOnBudgetScreen == "Y") {
        $scope.ShowBudgetDocList = true;
    }
    if (systemParentCoOptions[0].ShowBudgetTypeInd == "Y") {
        $scope.ShowBudgetTypeInd = true;
    }
    latestDocInfo = GetReportLatestDocInfo('LP');
    if (latestDocInfo !== "") {
        var docDetail = latestDocInfo.split(',');
        submittedStatus = docDetail[2];
        reviewedStatus = docDetail[3];
    }

    if (CompanyTypeCode === 'L') {
        $scope.BudgetLabelShow = false;
    }
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.lblCommon = localStorageService.get("commonLabels");

    if (MatterStatus == 'Closed') {
        bootbox.dialog({
            message: $scope.Labels.BudgetmsgForClosedMatters,
            title: $scope.Labels.MsgTitle,
            buttons: {
                Ok: {
                    label: "OK",
                    callback: function () {
                    }
                }
            }
        });
    }


    onload();

    function onload() {
        $.ajax({
            url: companyBudgetOnlyExists,
            data: {
                envId: Env,
                matterId: MatterId
            },
            dataType: "json",
            async: true,
            success: function (result) {
                $scope.MatterHasCompanyBudget = result;
            }
        });
        $.ajax({
            url: getbudgetinvoicetotalAPI,
            data: {
                iEnvId: Env,
                iMatterId: MatterId
            },
            dataType: "json",
            async: true,
            success: function (result) {
                BudgetInvoiceData = result;
                $.ajax({
                    url: getbudgetdataAPI,
                    data: {
                        iEnvId: Env,
                        MatterId: MatterId,
                        sCompanyType: CompanyTypeCode
                    },
                    dataType: "json",
                    async: true,
                    success: function (result) {
                        BudgetData = result;

                        $scope.Fees = BudgetData.Fees;
                        $scope.Expense = BudgetData.Expense;
                        $scope.Total = BudgetData.TotalAmount;
                        $scope.BudgetTypeId = BudgetData.BudgetTypeId;
                        $scope.FinalizedFees = BudgetInvoiceData.FinalizedFees;
                        $scope.FinalizedExpense = BudgetInvoiceData.FinalizedExpense;
                        $scope.FinalizedTotal = BudgetInvoiceData.FinalizedTotal;
                        $scope.RemainingBudgetFees = BudgetInvoiceData.RemainingBudgetFees;
                        $scope.RemainingBudgetExpense = BudgetInvoiceData.RemainingBudgetExpense;
                        $scope.RemainingBudgetTotal = BudgetInvoiceData.RemainingBudgetTotal;
                        $scope.SubmittedFees = BudgetInvoiceData.SubmittedFees;
                        $scope.SubmittedExpense = BudgetInvoiceData.SubmittedExpense;
                        $scope.SubmittedTotal = BudgetInvoiceData.SubmittedTotal;
                        $scope.RemainingBudgetSubmittedFees = "0.00";
                        $scope.RemainingBudgetSubmittedExpense = "0.00";
                        $scope.RemainingBudgetSubmittedTotal = "0.00";
                        $scope.ThirdPartyExpenses = BudgetInvoiceData.ThirdPartyExpenses;
                        $scope.SubmissionStatus = BudgetInvoiceData.SubmissionStatus;
                        $scope.SubmittedDate = BudgetInvoiceData.SubmittedAdte;
                        $scope.VersionNumber = BudgetInvoiceData.VersionNumber;
                        $scope.BudgetInd = BudgetInvoiceData.BudgetInd;
                        $scope.StaffInd = BudgetInvoiceData.BudgetStaffInd;
                        $scope.IcarInd = BudgetInvoiceData.ICARInd;
                        $scope.BudgetStaffReviewStatus = BudgetInvoiceData.BudgetStaffReviewStatus;
                        Staffing = $scope.StaffInd;
                        version = parseInt($scope.VersionNumber);
                        status = $scope.SubmissionStatus;

                        switch ($scope.SubmissionStatus) {
                            case "Being Prepared":
                                if (BudgetInvoiceData.BudReviewStatus === "P") {
                                    $scope.SubmissionStatusMsg = "Not Submitted";
                                    $scope.HideIfNotSubmitted = true;
                                } else if (BudgetInvoiceData.BudReviewStatus === "C") {
                                    $scope.SubmissionStatusMsg = $scope.Labels.BudgetBtnConsult;
                                }
                                break;
                            case "Under Review":
                                if (BudgetInvoiceData.BudReviewStatus === "C") {
                                    $scope.SubmissionStatusMsg = $scope.Labels.BudgetBtnConsult;
                                } else {
                                    $scope.SubmissionStatusMsg = "Submitted-Awaiting Review";
                                }
                                break;
                            case "Reviewed":
                                $scope.SubmissionStatusMsg = "Agree";
                                break;
                        }

                        if ($scope.MatterHasCompanyBudget) {
                            $scope.BudgetShow = false;
                            $scope.hideLoading = false;
                            $scope.BudgetStaffStatus = false;
                            $scope.BudgetHide = false;
                        }
                        else if ($scope.BudgetInd && $scope.IcarInd && $scope.IsICARAPPROVALFORBUDGETIND == true && submittedStatus != 'RV' && CompanyTypeCode == 'L') {
                            $scope.BudgetShow = false;
                            $scope.hideLoading = false;
                            $scope.BudgetIcarStatus = true;
                            $scope.BudgetHide = false;
                        }
                        else if ($scope.BudgetInd) {
                            BudgetDetailData()
                        }
                        else if (!$scope.BudgetInd) {
                            $scope.BudgetShow = false;
                            $scope.hideLoading = false;
                            $scope.BudgetStaffStatus = false;
                            $scope.BudgetHide = true;
                        }
                        createBudgetChart();
                        $scope.$apply();
                    }
                });
            }
        });
    }

    function amount() {

        $.ajax({
            url: companyBudgetOnlyExists,
            data: {
                envId: Env,
                matterId: MatterId
            },
            dataType: "json",
            async: false,
            success: function (result) {
                $scope.MatterHasCompanyBudget = result;
            }
        });

        $.ajax({
            url: getbudgetinvoicetotalAPI,
            data: {
                iEnvId: Env,
                iMatterId: MatterId
            },
            dataType: "json",
            async: false,
            success: function (result) {
                BudgetInvoiceData = result;
            }
        });

        $.ajax({
            url: getbudgetdataAPI,
            data: {
                iEnvId: Env,
                MatterId: MatterId,
                sCompanyType: CompanyTypeCode
            },
            dataType: "json",
            async: false,
            success: function (result) {
                BudgetData = result;
            }
        });

        $scope.Fees = BudgetData.Fees;
        $scope.Expense = BudgetData.Expense;
        $scope.Total = BudgetData.TotalAmount;
        $scope.BudgetTypeId = BudgetData.BudgetTypeId;
        $scope.FinalizedFees = BudgetInvoiceData.FinalizedFees;
        $scope.FinalizedExpense = BudgetInvoiceData.FinalizedExpense;
        $scope.FinalizedTotal = BudgetInvoiceData.FinalizedTotal;
        $scope.RemainingBudgetFees = BudgetInvoiceData.RemainingBudgetFees;
        $scope.RemainingBudgetExpense = BudgetInvoiceData.RemainingBudgetExpense;
        $scope.RemainingBudgetTotal = BudgetInvoiceData.RemainingBudgetTotal;
        $scope.SubmittedFees = BudgetInvoiceData.SubmittedFees;
        $scope.SubmittedExpense = BudgetInvoiceData.SubmittedExpense;
        $scope.SubmittedTotal = BudgetInvoiceData.SubmittedTotal;
        $scope.RemainingBudgetSubmittedFees = "0.00";
        $scope.RemainingBudgetSubmittedExpense = "0.00";
        $scope.RemainingBudgetSubmittedTotal = "0.00";
        $scope.ThirdPartyExpenses = BudgetInvoiceData.ThirdPartyExpenses;
        $scope.SubmissionStatus = BudgetInvoiceData.SubmissionStatus;
        $scope.SubmittedDate = BudgetInvoiceData.SubmittedAdte;
        $scope.VersionNumber = BudgetInvoiceData.VersionNumber;
        $scope.BudgetInd = BudgetInvoiceData.BudgetInd;
        $scope.StaffInd = BudgetInvoiceData.BudgetStaffInd;
        $scope.IcarInd = BudgetInvoiceData.ICARInd;
        $scope.BudgetStaffReviewStatus = BudgetInvoiceData.BudgetStaffReviewStatus;

        switch ($scope.SubmissionStatus) {
            case "Being Prepared":
                if (BudgetInvoiceData.BudReviewStatus === "P") {
                    $scope.SubmissionStatusMsg = "Not Submitted";
                } else if (BudgetInvoiceData.BudReviewStatus === "C") {
                    $scope.SubmissionStatusMsg = $scope.Labels.BudgetBtnConsult;
                }
                break;
            case "Under Review":
                if (BudgetInvoiceData.BudReviewStatus === "C") {
                    $scope.SubmissionStatusMsg = $scope.Labels.BudgetBtnConsult;
                } else {
                    $scope.SubmissionStatusMsg = "Submitted-Awaiting Review";
                }
                break;
            case "Reviewed":
                $scope.SubmissionStatusMsg = "Agree";
                break;
        }
    }

    $.ajax({
        url: GetGlobalBudgetApprovalInd,
        data: {
            envId: Env,
            matterId: MatterId
        },
        dataType: "json",
        async: true,
        success: function (result) {

            flag = result;
        }
    });

    function createBudgetChart() {
        var limit = parseInt($scope.Total) + 50;
        $("#BudgetChart").kendoChart({
            legend: {
                visible: true,
                position: 'bottom'
            },
            seriesDefaults: {
                type: "bar"
            },
            series: [{
                name: $scope.Labels.lblFee,
                data: [
                    {
                        value: $scope.Fees,
                        tooltip: $scope.Fees,
                        color: '#7092BE'
                    }, {
                        value: $scope.FinalizedFees,
                        tooltip: $scope.FinalizedFees,
                        color: '#7092BE'
                    }, {
                        value: $scope.SubmittedFees,
                        tooltip: $scope.SubmittedFees,
                        color: '#7092BE'
                    }, {
                        value: Math.abs($scope.RemainingBudgetFees),
                        tooltip: $scope.RemainingBudgetFees,
                        color: $scope.RemainingBudgetFees >= 0 ? '#7092BE' : '#FF0000'
                    }, {
                        value: 0,
                        tooltip: 0,
                        color: '#7092BE'
                    }
                ],
                color: '#7092BE'
            }, {
                name: $scope.Labels.lblExp,
                data: [
                    {
                        value: $scope.Expense,
                        tooltip: $scope.Expense,
                        color: '#A349A4'
                    }, {
                        value: $scope.FinalizedExpense,
                        tooltip: $scope.FinalizedExpense,
                        color: '#7092BE'
                    }, {
                        value: $scope.SubmittedExpense,
                        tooltip: $scope.SubmittedExpense,
                        color: '#A349A4'
                    }, {
                        value: Math.abs($scope.RemainingBudgetExpense),
                        tooltip: $scope.RemainingBudgetExpense,
                        color: $scope.RemainingBudgetExpense >= 0 ? '#A349A4' : '#FF0000'
                    }, {
                        value: $scope.ThirdPartyExpenses,
                        tooltip: $scope.ThirdPartyExpenses,
                        color: '#A349A4'
                    }
                ],
                color: '#A349A4'
            },
            {
                name: $scope.Labels.lblTotal,
                data: [
                    {
                        value: $scope.Total,
                        tooltip: $scope.Total,
                        color: '#22B14C'
                    }, {
                        value: $scope.FinalizedTotal,
                        tooltip: $scope.FinalizedTotal,
                        color: '#7092BE'
                    }, {
                        value: $scope.SubmittedTotal,
                        tooltip: $scope.SubmittedTotal,
                        color: '#22B14C'
                    }, {
                        value: Math.abs($scope.RemainingBudgetTotal),
                        tooltip: $scope.RemainingBudgetTotal,
                        color: $scope.RemainingBudgetTotal >= 0 ? '#22B14C' : '#FF0000'
                    }, {
                        value: 0,
                        tooltip: 0,
                        color: '#22B14C'
                    }
                ],
                color: '#22B14C'
            }],
            valueAxis: {
                max: limit,

                line: {
                    visible: true
                },
                minorGridLines: {
                    visible: true
                },
                labels: {
                    rotation: "auto"
                }
            },
            categoryAxis: {
                categories: ["Budget Total", "Finalized Amount", "Pending Amount", "Remaining Budget", "Third Party"],
                majorGridLines: {
                    visible: false
                }
            },
            tooltip: {
                visible: true,
                template: "#= series.name #: #= dataItem.tooltip #"
            }
        });
    }

    var formData; // = new FormData();
    $scope.files;

    $scope.AddDocument = function () {
        if (!$scope.ShowUploadDocument) {
            $scope.ShowUploadDocument = true;
            formData = new FormData();
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

            $("#files").kendoUpload({
                async: {
                    removeUrl: "remove",
                    autoUpload: false,
                    withCredentials: false
                },
                template: "<div class='file-wrapper'>" +
                    "File Name: #=name#" +
                    "<br>File Size: #=size# " +
                    "<button type='button' class='k-upload-action' style='position: absolute; top: 0; right: 0;'></button>" +
                    "</div>",
                multiple: true,
                localization: {
                    dropFilesHere: "DropFileHere",
                    select: $scope.lblCommon.lblSelFiles
                },
                remove: onRemove,
                upload: onUpload,
                select: onSelect,
                progress: onProgress,
                success: onSuccess,
                cancel: onCancel,
                error: onError,
                complete: onComplete
            });
        }

        $scope.getBudgetDocCategoryId();
    }

    $scope.getBudgetDocCategoryId = function () {

        $.ajax({
            url: getBudgetDocCategoryId,
            data: {
                envId: Env,
                matterId: MatterId,
            },
            dataType: "json",
            async: false,
            success: function (result) {
                $scope.BudgetDocCategoryId = result;
            }
        });
    }

    function onRemove(e) {
        var i = 0;
        for (i = 0; i < e.files.length; i++) {
            $scope.files.splice($scope.files.indexOf(e.files[i]), 1);
        }

        if ($scope.files.length >= 1)
            $scope.IsSaveDocMgmtEnable = false;
        else
            $scope.IsSaveDocMgmtEnable = true;

        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    function onUpload(e) {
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

    function onSelect(e) {
        if (!$scope.onSelectTrigger) {
            $scope.filesizeinbytes = [];
            $scope.filesizeinbytes.push(e.files);
            //return CheckFileExtension(e);
            CheckFileExtension(e);
            $scope.onSelectTrigger = true;
        }

        if ($scope.docsUploaded) {
            setTimeout(function () {
                if ($(".k-file").length > 1) {
                    $(".k-file")[1].remove();
                    $scope.docsUploaded = false;
                }
            }, 500);
        }
    }

    function onProgress(e) {

    }

    function onSuccess(e) {
        e.size = 2000;
    }

    function onCancel(e) {

    }

    function onError(e) {

    }

    function onComplete(e) {
        e.sender.element.closest('.k-upload').find('.k-upload-status.k-upload-status-total').hide();
        $scope.files = null;
    }

    function CheckFileExtension(e) {
        var isValid = true;
        var files = e.files;
        if (files !== null) {
            var extension = files[0].extension;
        }
        isFileSelected = true;

        $scope.FileIcon = addExtensionClass(extension);
        var message = "";
        for (var i = 0; i < e.files.length; i++) {
            if (FileFilter.indexOf(e.files[i].extension) == -1) {
                message = message + "\u2022" + " " + e.files[i].name + " " + '- Invalid File<br />'
                e.preventDefault();
                isValid = false;

                if ($scope.docsUploaded) {
                    setTimeout(function () {
                        if ($(".k-file").length > 0) {
                            $(".k-file")[0].remove();
                            $scope.docsUploaded = false;
                        }
                    }, 500);
                }
            }
            else if ((e.files[0].size > FileMaxSize) == 1) {
                message = message + "\u2022" + " " + e.files[0].name + " file size exceeds the maximum limit. Maximum file size upload is " + FileMaxSize / (1024 * 1024) + ' MB.<br />'
                e.preventDefault();
                isValid = false;
                if ($scope.docsUploaded) {
                    setTimeout(function () {
                        if ($(".k-file").length > 0) {
                            $(".k-file")[0].remove();
                            $scope.docsUploaded = false;
                        }
                    }, 500);
                }
            }
        }

        if (message == "") {
            setFilesPro(e);
        }

        if (message != "") {
            showLssNotification("", message, 'warning');
        }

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

    function setFilesPro(e) {
        for (var i = 0; i < e.files.length; i++) {
            $scope.files.push(e.files[i]);

            if (($scope.files[i].size / 1024) / 1024 > 1) {
                $scope.files[i].size = (($scope.files[i].size / 1024) / 1024).toFixed(2) + " MB";
            }
            else if ($scope.files[i].size > 1000) {
                $scope.files[i].size = ($scope.files[i].size * 0.001).toFixed(2) + " KB";
            }
            else
                $scope.files[i].size = $scope.files[i].size + " bytes";
        }

        if (e.files.length >= 1)
            $scope.IsSaveDocMgmtEnable = false;
        else
            $scope.IsSaveDocMgmtEnable = true;

        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    $scope.setFiles = function (element) {
        $scope.onSelectTrigger = false;
        $scope.$apply(function (scope) {
            $scope.files1 = [];
            for (var i = 0; i < element.files.length; i++) {
                $scope.files1.push(element.files[i]);
                formData.append("file", $scope.files1[i]);
            }
        });
    }

    $scope.InvDocSave = function () {
        if ($scope.files == "Files") {
            $scope.files = null;
        }

        var lenVal = $scope.files.length;
        var msg = "";
        var k = 0;
        var _fileName = "";
        var fileBytes = 0;
        var count = 0;
        var fileContentType = "";
        var fileContentLength = 0;
        var fileExtension = "";
        var DocmanName = "";
        var _userId = localStorageService.get("userProfileData").EmployeeId;

        if ($scope.files != null) {
            $scope.hideLoading = true;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

            for (k = 0; k < $scope.files.length; k++) {
                _fileName = $scope.files[k].name;
                fileBytes = $scope.files[k].size;
                fileContentType = $scope.files[k].rawFile.type;
                fileContentLength = $scope.files[k].rawFile.size;
                var len = $scope.files[k].extension.length;
                fileExtension = ($scope.files[k].extension).substring(1, len);
                DocmanName = _fileName.substring(0, (_fileName.indexOf(".")));

                if (fileContentType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
                    fileContentType = 'application/msword';
                }

                $http.post(upLoadDocDocument, formData,
                    {
                        withCredentials: false,
                        headers: {
                            'Content-Type': undefined
                        },
                        transformRequest: angular.identity,
                        params: {
                            envId: Env, docmanId: parseInt($scope.BudgetDocCategoryId), docName: DocmanName, fileName: _fileName,
                            authorName: '', fileDesc: '', fileKeywords: '', userId: _userId, contentType: fileContentType, contentLength: fileContentLength,
                            docTypeID: 1, fileExt: fileExtension
                        }
                    }).success(function (result) {
                        count++;
                        var errType = "";
                        if (result !== "") {
                            msg = msg + "\u2022" + " " + result;
                            errType = 'warning';
                        }
                        if (count === lenVal) {
                            if (msg === "") {
                                msg = "File(s) uploaded successfully.";
                                errType = 'success';

                                var fileList = $("#files").data("kendoUpload");
                                if (fileList !== null && fileList !== undefined) {
                                    var i = 0;
                                    for (i = 0; i < fileList.getFiles().length; i++) {
                                        $scope.files.splice($scope.files.indexOf(0), 1);
                                    }

                                    if ($scope.files.length >= 1)
                                        $scope.IsSaveDocMgmtEnable = false;
                                    else
                                        $scope.IsSaveDocMgmtEnable = true;
                                }
                            }

                            $(".k-upload-files.k-reset").remove();
                            $(".k-upload-files").remove();
                            $(".k-upload-status").remove();
                            $(".k-upload.k-header").addClass("k-upload-empty");
                            $(".k-upload-button").removeClass("k-state-focused");
                            $scope.files = [];
                            $scope.files1 = [];
                            kendo.unbind($("#files"));
                            $scope.docsUploaded = true;
                            if ($scope.ShowBudgetDocList) {
                                $scope.BudgetDocsGridOptions.dataSource.read();
                            }

                            showLssNotification('Legal Solutions Suite', msg, errType);
                            $scope.ShowUploadDocument = false;

                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }
                        }

                        $scope.hideLoading = false;
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                    }).error(function (result) {
                        $scope.hideLoading = false;
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                    });
            }
        }
    }

    function BudgetDetailData() {
        if (MatterStatus != "Closed") {
            if (CompanyTypeCode === 'L' && status === "Reviewed") {
                $scope.Showbutton = false;
                $scope.Showversionbutton = true;
            }
            else if (CompanyTypeCode === 'L' && status === "Under Review") {
                $scope.Showbutton = false;

            }

            if (CompanyTypeCode === 'D' && status === "Reviewed") {
                $scope.Showconsultbutton = true;
                $scope.Showbutton = false;
                $scope.Shownotificationbutton = true;
            }
            else if (CompanyTypeCode === 'D' && status === "Being Prepared") {
                $scope.Showbutton = false;
                $scope.Shownotificationbutton = false;
            }
            else if (CompanyTypeCode === 'D' && status === "Under Review") {
                $scope.Shownotificationbutton = true;
            }
        }
        else {
            $scope.Showbutton = false;
            $scope.Showversionbutton = false;
            $scope.Showconsultbutton = false;
        }
        //Budget Print Function
        $http({
            method: 'GET',
            cache: false,
            url: BudgetPrint,
            params: {
                envId: Env,
                matterId: MatterId,
            }
        }).success(function (data) {
            localStorageService.add("BudgetPrint", data);
        }).error(function (data) {
        });

        //Kendo Tree Data source for budget
        var GriddataSource = new kendo.data.TreeListDataSource({
            transport: {
                read: {
                    url: BudgetSubmittedDetail,
                    dataType: "json"
                },

                parameterMap: function (options, operation) {
                    if (operation === "read") {
                        return {
                            envId: Env,
                            matterId: MatterId,
                            companyType: CompanyTypeCode
                        }
                    }
                }
            },
            requestEnd: function (e) {
                $scope.hideLoading = false;
            },
            schema: {
                model: {
                    id: "id",
                    parentId: "parentId",
                    fields: {
                        id: {
                        },
                        parentId: {
                            nullable: true
                        }
                    }
                }
            }
        });

        function LoadBudgetTypes() {
            var budgetTypedataSource = new kendo.data.DataSource({
                transport: {
                    read: {
                        url: GetBudgetTypesAPI,
                        data: { iEnvID: Env },
                        dataType: "json",
                        cache: true,
                    }
                }
            });

            $("#cmbBudgetType").kendoComboBox({ dataSource: budgetTypedataSource, dataTextField: "BudgetTypeDesc", dataValueField: "BudgetTypeId" });
            var cmbBudgetType = $('#cmbBudgetType').data("kendoComboBox");
            if ((cmbBudgetType !== undefined) && (cmbBudgetType !== null)) {
                cmbBudgetType.refresh();
                cmbBudgetType.input.attr("placeholder", "No Selection");
                cmbBudgetType.value("");
            }

            if ($scope.BudgetTypeId !== null) {
                var cmbCasetype = $('#cmbBudgetType').data("kendoComboBox");
                if ($scope.BudgetTypeId == 0) $scope.BudgetTypeId = null;
                cmbCasetype.value($scope.BudgetTypeId);
            }

        }
        LoadBudgetTypes();

        //Kendo Tree
        $("#treelist").kendoTreeList({
            dataSource: GriddataSource,
            height: 400,
            change: onChange,
            resizable: true,
            dataBound: listdatabound,
            selectable: "cell",
            columns: childGridCoulmns(Staffing)
        });

        function childGridCoulmns(key) {
            var columns = [];
            if (key) {
                columns[0] = {
                    title: " ",
                    template: $("#CdDesctemplate").html(),
                    width: "40%"
                };
                columns[1] = {
                    template: $("#Stafftemplate").html(),
                    title: " ",
                    width: "15%"
                };
                columns[2] =
                {
                    template: $("#Datetemplate").html(),
                    title: $scope.Labels.BudgetDate,
                    width: "10%"
                };
                columns[3] = {
                    template: $("#Amounttemplate").html(),
                    title: $scope.Labels.BudgetAmount,
                    width: "10%"
                };
                columns[4] = {
                    template: $("#AmountSpendtemplate").html(),
                    title: "Pending Amount",
                    style: "white-space: normal",
                    width: "10%"
                };
                columns[5] = {
                    template: $("#PaidAmountTemplate").html(),
                    title: "Finalized Amount",
                    style: "white-space: normal",
                    width: "10%"
                };
                columns[6] = {
                    template: $("#Statustemplate").html(),
                    title: $scope.Labels.BudgetReview,
                    width: "10%"
                };
                columns[7] = {
                    template: $("#Notestemplate").html(),
                    title: $scope.Labels.BudgetNotes,
                    width: "10%"
                };
            }
            else {
                columns[0] = {
                    title: " ",
                    template: $("#CdDesctemplate").html(),
                    width: "40%"
                };
                columns[1] =
                {
                    template: $("#Datetemplate").html(),
                    title: $scope.Labels.BudgetDate,
                    width: "10%"
                };
                columns[2] = {
                    template: $("#Amounttemplate").html(),
                    title: $scope.Labels.BudgetAmount,
                    width: "10%"
                };
                columns[3] = {
                    template: $("#AmountSpendtemplate").html(),
                    title: "Pending Amount",
                    style: "white-space: pre-wrap",
                    width: "10%"
                };
                columns[4] = {
                    template: $("#PaidAmountTemplate").html(),
                    title: "Finalized Amount",
                    style: "white-space: normal",
                    width: "10%"
                };
                columns[5] = {
                    template: $("#Statustemplate").html(),
                    title: $scope.Labels.BudgetReview,
                    width: "10%"
                };
                columns[6] = {
                    template: $("#Notestemplate").html(),
                    title: $scope.Labels.BudgetNotes,
                    width: "10%"
                };
            }
            return columns;
        };

        //For getting data of Primary Node on grid data bind
        function listdatabound(kendoEvent) {

            var grid = kendoEvent.sender;
            var status = $scope.SubmissionStatus;
            gridRows = grid._contentTree.children.length;
            var treelist = $("#treelist").data("kendoTreeList");
            row = treelist.content.find("tr:visible").eq(0);
            treelist.expand(row);
            length = kendoEvent.sender.dataSource._data.length;
            data = kendoEvent.sender.dataSource._data;

            for (var i = 0; i < length; i++) {
                var Descrip = data[i].Descrip;
                var parntId = data[i].parentId;
                var LevelId = data[i].LevelId;
                var codeX = data[i].Cd.charAt(0);

                // Start: Used to store all Id with Status Pending for global budget update from div side.
                if (data[i].Status == "Pending" && CompanyTypeCode === 'D') {
                    globalUpdateId.push(data[i].id)
                }
                // End: Used to store all Id with Status Pending for global budget update from div side.

                // Fee Level
                if (codeX === "L") {
                    globalUpdateFeeId.push(data[i].id)
                }

                // Expense Level
                if (codeX === "E") {
                    globalUpdateExpId.push(data[i].id)
                }

                if (parntId === null) {
                    parentId = data[i].id;
                }
                else if (Descrip === "Fees" && LevelId === "FeeExp") {
                    parentIdFee = data[i].id;
                }
                else if (Descrip === "Expenses" && LevelId === "FeeExp") {
                    parentIdExp = data[i].id;
                }
            }

            if (CompanyTypeCode === 'L') {
                if (status === "Being Prepared") {
                    $('.amount').addClass('Select');
                    $('.addbutton').addClass("k-state-enabled");
                    $('.deletebutton').addClass("k-state-enabled");
                }
                else {
                    $('.addbutton').addClass("k-state-disabled");
                    $('.deletebutton').addClass("k-state-disabled");
                }
                $('.buttonstatus').addClass("k-state-disabled");
            }
            else {
                $('.status').addClass('Select')
                $('.addbutton').addClass("k-state-disabled");
                $('.amount').addClass("k-state-disabled");
                if (flag != "Y") {
                    $("#" + parentId + "a").addClass("k-state-disabled");
                }
            }

            if (typeof $scope.currentRow !== 'undefined') {
                var dataItem = treelist.dataItem($scope.currentRow);
                ExpandRow(treelist, dataItem);
            }
        }

        status = $scope.SubmissionStatus;

        function onChange(arg) {
            localStorageService.add("store", val);
            storedata = localStorageService.get("store");
            localStorageService.add("level", Level);
            storelevel = localStorageService.get("level");

            val = this.dataItem(this.select()).id;
            localStorageService.add("selectedGridRow", val);
            Level = this.dataItem(this.select()).LevelId;
            NotesInd = this.dataItem(this.select()).NotesInd;
            Description = this.dataItem(this.select()).Descrip;
            parid = this.dataItem(this.select()).parentId;
            $('td').removeClass('k-state-selected');
            gridSelect()
        }

        function gridSelect() {
            if (CompanyTypeCode === 'L' && status === "Being Prepared") {
                if ($scope.Labels.BudgetDate === $scope.PrevColumn || ($scope.Labels.BudgetDate === $scope.PrevColumn && colName === $scope.Labels.BudgetAmount) || ($scope.PrevColumn !== $scope.Labels.BudgetAmount && colName === $scope.Labels.BudgetDate)) {
                    Date(colName);
                }

                else if ($scope.Labels.BudgetAmount === $scope.PrevColumn) {
                    Calculation(colName);
                }
                else {
                    Date(colName);
                    Calculation(colName);
                }
                $scope.PrevColumn = colName;
            }
            else if (CompanyTypeCode === 'D' && status === "Under Review") {
                if (colName === $scope.Labels.BudgetReview) {
                    buttonId = parseInt(row.find(".buttonstatus")[0].id.replace('a', ''));
                    BudgetStatus(colName);
                }
            }
        }

        function gridSelectButton() {
            if (CompanyTypeCode === 'D' && status === "Under Review") {
                if (colName === $scope.Labels.BudgetReview) {
                    buttonId = parseInt(row.find(".buttonstatus")[0].id.replace('a', ''));
                    BudgetStatus(colName);
                }
            }
        }

        var colIdx;
        var colName;
        var row;
        //Click event of Kendo Grid Column
        var grid = $("#treelist").data("kendoTreeList");
        $(grid.tbody).on("click", "td", function (e) {
            row = $(this).closest("tr");
            $scope.currentRow = row;
            colIdx = $("td", row).index(this);
            colName = $('#treelist').find('th').eq(colIdx).text();
            gridSelectButton();
        });

        function isValidDate(date) {
            var valid = true;
            if (date === "none" || date == '') {
                valid = true;
            }
            else if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(date)) {
                date = date.split(/[/]/g);
                var month = parseInt(date[0]);
                var day = parseInt(date[1]);
                var year = parseInt(date[2]);

                if ((month < 1) || (month > 12)) valid = false;
                else if ((day < 1) || (day > 31)) valid = false;
                else if (((month === 4) || (month === 6) || (month === 9) || (month === 11)) && (day > 30)) valid = false;
                else if ((month === 2) && (((year % 400) === 0) || ((year % 4) === 0)) && ((year % 100) !== 0) && (day > 29)) valid = false;
                else if ((month === 2) && ((year % 100) === 0) && (day > 29)) valid = false;
                else if ((month === 2) && (day > 28) && ((year % 4) !== 0)) valid = false;
            }
            else {
                valid = false;
            }

            return valid;
        }

        //Function used to change date from lawfirm side
        function Date(colName) {

            var textAmount;
            var textDate;
            saveDate = 1;
            saveAmount = 0;
            if (colName === $scope.Labels.BudgetDate) {
                //For matter,Fee and Expense level nodes Date in not clickable
                if (val !== parentId && val !== parentIdFee && val !== parentIdExp) {
                    $("#" + val + "nd").show();//here nd stands for datetextbox
                    $("#" + val + "d").hide();//here d stands for datelabel
                }

                if (val.toString() !== storedata && storedata !== "-2") {

                    textDate = ($("#" + storedata + "nd")[0].value);
                    $("#" + storedata + "nd").hide();
                    $("#" + storedata + "d").show();
                    if (isValidDate(textDate)) {
                        $("#" + storedata + "d")[0].innerText = textDate;
                        textAmount = $("#" + storedata + "l")[0].innerText;
                        PushData(storedata, textAmount, textDate, storelevel, 'P');
                    }
                    else {
                        $("#" + storedata + "nd")[0].value = $("#" + storedata + "d")[0].innerText;
                    }
                }

                //If child node have date then parent node should be non editable.
                if (document.getElementsByName(val).length !== 0) {
                    childcount = document.getElementsByName(val).length;

                    for (i = 0; i < childcount; i += 3) {
                        if (document.getElementsByName(val)[i].innerText !== "none") {
                            $("#" + val + "nd").hide();
                            $("#" + val + "d").show();
                            break;
                        }
                    }
                }
            }
            else {
                if (val.toString() === storedata) {

                    $("#" + val + "nd").hide();
                    $("#" + val + "d").show();
                    if ($("#" + val + "nd")[0].value !== $("#" + val + "d")[0].innerText) {
                        textDate = ($("#" + val + "nd")[0].value)
                        $("#" + val + "nd").hide();
                        $("#" + val + "d").show();
                        if (isValidDate(textDate)) {
                            $("#" + val + "d")[0].innerText = textDate;
                            textAmount = $("#" + val + "l")[0].innerText;
                            PushData(val, textAmount, textDate, Level, 'P');
                        }
                        else {
                            $("#" + val + "nd")[0].value = $("#" + val + "d")[0].innerText;
                            showLssNotification('Info', $scope.Labels.BudgetInvalidDate, 'error');
                        }
                    }
                }
                else if ($("#" + storedata + "nd")[0] !== undefined) {

                    $("#" + storedata + "nd").hide();
                    $("#" + storedata + "d").show();
                    if ($("#" + storedata + "nd")[0].value !== $("#" + storedata + "d")[0].innerText) {
                        textDate = ($("#" + storedata + "nd")[0].value);

                        if (isValidDate(textDate)) {
                            $("#" + storedata + "d")[0].innerText = textDate;
                            textAmount = $("#" + storedata + "l")[0].innerText;
                            PushData(storedata, textAmount, textDate, storelevel, 'P');
                        }
                        else {
                            $("#" + storedata + "nd")[0].value = $("#" + storedata + "d")[0].innerText;
                            showLssNotification('Info', $scope.Labels.BudgetInvalidDate, 'error');
                        }
                    }
                }
            }
        }

        //Function used to change Amount from lawfirm side
        function Calculation(colName) {
            pid = 0;
            var value = val;
            var textAmount;
            var textDate;
            var storedata1 = parseInt(storedata);
            saveAmount = 1;
            saveDate = 0;
            var showtext = 0;
            if (storedata !== "-2") {
                var Amount1 = ($("#" + storedata + "t")[0].value);
                ($("#" + storedata + "t")[0].value) = Amount1.replace(/\,/g, '');
            }

            //Validation if Totalamount is readonly
            if (colName === $scope.Labels.BudgetAmount) {

                if ($("#" + val + "l").css('display') === 'none') {
                    showtext = 1;
                }

                if (val !== parentId) {
                    var childHasdata = CheckifchildHasvalidAmount(parid);
                    if (Level != "FeeExp" && !childHasdata && parid !== null && parseFloat($("#" + parid + "l")[0].innerText.replace(/,/g, '')) > 0) {
                        bootbox.dialog({
                            message: $scope.Labels.PLNBG_PhaseTaskeditMsg,
                            title: "Alert",
                            buttons: {
                                Yes: {
                                    label: $scope.lblCommon.lblCYes,
                                    callback: function () {
                                        $("#" + val + "t").show();
                                        $("#" + val + "t").focus();
                                        $("#" + val + "l").hide();
                                    }
                                },
                                No: {
                                    label: $scope.lblCommon.lblCNo,
                                }
                            }
                        });
                    }
                    else {
                        $("#" + val + "t").show();
                        $("#" + val + "t").focus();
                        $("#" + val + "l").hide();
                    }
                }

                if (val.toString() !== storedata && storedata !== "-2") {

                    $("#" + storedata + "t").hide(); //Here t stands for text
                    $("#" + storedata + "l").show(); //Here l stands for label
                    if (isNaN(parseFloat($("#" + storedata + "t")[0].value)) === true) {
                        showLssNotification('Info', $scope.Labels.BudgetInvalidAmount, 'error');
                        $("#" + storedata + "t")[0].value = $("#" + storedata + "l")[0].innerText;
                    }
                    else if (parseFloat($("#" + storedata + "t")[0].value).toFixed(2) > 99999999.99) {
                        showLssNotification('Info', $scope.Labels.BudgetInvalidMaxAmount, 'error');
                        $("#" + storedata + "t")[0].value = $("#" + storedata + "l")[0].innerText;
                    }
                    else {
                        textAmount = parseFloat($("#" + storedata + "t")[0].value);
                        textAmount = textAmount.toFixed(2);
                        textAmount = formatNumber(textAmount);
                        if (textAmount !== $("#" + storedata + "l")[0].innerText) {
                            $("#" + storedata + "l")[0].innerText = textAmount;
                            textDate = $("#" + storedata + "d")[0].innerText;
                            PushData(storedata, textAmount, textDate, storelevel, 'P');

                            $("#" + storedata + "a").hide(); //Here a stands for agree
                            $("#" + storedata + "p").show(); //Here p stands for pending
                            ParentAmountCal(storedata1);
                        }
                    }
                }

                //For checking if child node have amount,then parent node shld be non editable.
                if (document.getElementsByName(val).length !== 0) {
                    var currentElement = document.getElementsByName(val);
                    childcount = currentElement.length;

                    for (i = 1; i < childcount; i += 3) {
                        if (parid !== null && parseFloat($("#" + parid + "l")[0].innerText.replace(/,/g, '')) > 0 && showtext === 0 && val !== null && parseFloat($("#" + val + "l")[0].innerText.replace(/,/g, '')) > 0) {
                            var message;
                            $scope.ScrollBeforePopMsgX = window.parent.scrollX;
                            $scope.ScrollBeforePopMsgY = window.parent.scrollY;
                            if ($($scope.currentRow[0].cells[0]).text().trim().substr(-8) === "Expenses") {
                                message = $scope.Labels.BudgetNotificationExpenseAmountEdit;
                            }
                            else if (($($scope.currentRow[0].cells[0]).text().trim().substr(-4) === "Fees")) {
                                message = $scope.Labels.BudgetNotificationFeeAmountEdit;
                            }
                            else {
                                message = $scope.Labels.BudgetNotificationAmountEdit;
                            }
                            bootbox.dialog({
                                message: message,
                                title: "Alert",
                                buttons: {
                                    Yes: {
                                        label: $scope.lblCommon.lblCYes,
                                        callback: function () {
                                            $("#" + val + "t").show();
                                            $("#" + val + "l").hide();
                                            ClearChildAmounts(val);
                                            setTimeout(function () { window.parent.scrollTo($scope.ScrollBeforePopMsgX, $scope.ScrollBeforePopMsgY) }, 500);
                                        }
                                    },
                                    No: {
                                        label: $scope.lblCommon.lblCNo,
                                        callback: function () {
                                            $("#" + val + "t").hide();
                                            $("#" + val + "l").show();
                                            setTimeout(function () { window.parent.scrollTo($scope.ScrollBeforePopMsgX, $scope.ScrollBeforePopMsgY) }, 500);
                                        }
                                    }
                                }
                            });
                            break;
                        }
                    }
                }
            }
            //If selected column ids not Amount  
            else {
                //To check if user clicked on same grid row 
                if (val.toString() === storedata) {
                    $("#" + val + "t").hide();
                    $("#" + val + "l").show();
                    if ($("#" + val + "t")[0].value === "" || isNaN($("#" + val + "t")[0].value) === true) {
                        showLssNotification('Info', $scope.Labels.BudgetInvalidAmount, 'error');
                        $("#" + val + "t")[0].value = $("#" + val + "l")[0].innerText;
                    }
                    else if (parseFloat($("#" + val + "t")[0].value).toFixed(2) > 99999999.99) {
                        showLssNotification('Info', $scope.Labels.BudgetInvalidMaxAmount, 'error');
                        $("#" + val + "t")[0].value = $("#" + val + "l")[0].innerText;
                    }
                    else if ($("#" + val + "t")[0].value !== "") {
                        textAmount = parseFloat($("#" + val + "t")[0].value)
                        textAmount = textAmount.toFixed(2);
                        textAmount = formatNumber(textAmount);
                        if (textAmount !== $("#" + val + "l")[0].innerText) {
                            $("#" + val + "l")[0].innerText = textAmount;
                            textDate = $("#" + val + "d")[0].innerText;
                            PushData(val, textAmount, textDate, Level, 'P');
                            $("#" + val + "a").hide();
                            $("#" + val + "p").show();
                            ParentAmountCal(value);
                        }
                    }
                }
                else if ($("#" + storedata + "l")[0] !== undefined) {
                    $("#" + storedata + "t").hide();
                    $("#" + storedata + "l").show();
                    if ($("#" + storedata + "t")[0].value === "" || isNaN($("#" + storedata + "t")[0].value) === true) {
                        showLssNotification('Info', $scope.Labels.BudgetInvalidAmount, 'error');
                        $("#" + storedata + "t")[0].value = $("#" + storedata + "l")[0].innerText;
                    }
                    else if (parseFloat($("#" + storedata + "t")[0].value).toFixed(2) > 99999999.99) {
                        showLssNotification('Info', $scope.Labels.BudgetInvalidMaxAmount, 'error');
                        $("#" + storedata + "t")[0].value = $("#" + storedata + "l")[0].innerText;
                    }
                    else {
                        if ($("#" + storedata + "t")[0].value !== "") {
                            textAmount = parseFloat($("#" + storedata + "t")[0].value);
                            textAmount = textAmount.toFixed(2);
                            textAmount = formatNumber(textAmount);
                            if (textAmount !== $("#" + storedata + "l")[0].innerText) {
                                $("#" + storedata + "l")[0].innerText = textAmount;
                                textDate = $("#" + storedata + "d")[0].innerText;
                                PushData(storedata, textAmount, textDate, storelevel, 'P');
                                $("#" + storedata + "a").hide();
                                $("#" + storedata + "p").show();
                                ParentAmountCal(storedata1);
                            }
                        }
                    }
                }
            }
        }

        function ClearChildAmounts(val) {
            if (document.getElementsByName(val).length !== 0) {
                childcount = document.getElementsByName(val).length;
                for (i = 1; i < childcount; i += 3) {
                    ResetChildAmounts(val, i)
                }
            }
        }

        function ResetChildAmounts(val, index) {
            if (parseFloat($(document.getElementsByName(val)[index]).text().replace(/,/g, '')) > 0.00) {
                element = $(document.getElementsByName(val)[index]);
                element.text("0.00");
                element.val(0);
                $("#" + element[0].id.substr(0, element[0].id.length - 1) + "t").val(0);
                childId = document.getElementsByName(val)[index].id;
                childval = childId.substr(0, childId.length - 1);
                var txtPhAmt = $("#" + childval + "l")[0].innerText;
                var txtPhDte = $("#" + childval + "d")[0].innerText;
                var txtPhLvl = $("#" + childval + "ph")[0].innerText;
                PushData(childval, txtPhAmt, txtPhDte, txtPhLvl, 'P');

                if (document.getElementsByName(childval).length !== 0) {
                    childvalcount = document.getElementsByName(childval).length;
                    for (j = 1; j < childvalcount; j += 3) {
                        if (parseFloat($(document.getElementsByName(childval)[j]).text().replace(/,/g, '')) > 0.00) {
                            elementval = $(document.getElementsByName(childval)[j]);
                            elementval.text("0.00");
                            elementval.val(0);
                            $("#" + elementval[0].id.substr(0, elementval[0].id.length - 1) + "t").val(0);
                            grandChildId = document.getElementsByName(childval)[j].id;
                            grandChildVal = grandChildId.substr(0, grandChildId.length - 1);
                            var txtAmt = $("#" + grandChildVal + "l")[0].innerText;
                            var txtDte = $("#" + grandChildVal + "d")[0].innerText;
                            var txtLvl = $("#" + grandChildVal + "ph")[0].innerText;
                            PushData(grandChildVal, txtAmt, txtDte, txtLvl, 'P');
                        }
                    }
                }
            }
        }

        function CheckifchildHasvalidAmount(val) {
            var Hasdata = false;
            if (document.getElementsByName(val).length !== 0) {
                childcount = document.getElementsByName(val).length;
                for (i = 1; i < childcount; i += 3) {
                    childId = document.getElementsByName(val)[i].id;
                    childval = childId.substr(0, childId.length - 1);
                    if ($(document.getElementsByName(val)[i]).text() != "0.00" || (storedata == childval && $("#" + storedata + "t")[0].value !== "0")) {
                        Hasdata = true;
                    }
                }
            }
            return Hasdata;
        }

        //Function for calculation af all effected parent nodes
        function ParentAmountCal(Id) {
            pid = 0;
            var amount = 0;
            for (j = 0; j <= 3; j++) {

                for (i = 0; i < length; i++) {
                    if (data[i].id === Id) {
                        pid = data[i].parentId;
                        childcount = document.getElementsByName(pid).length;

                        for (i = 1; i < childcount; i += 3) {
                            amount = parseFloat((document.getElementsByName(pid)[i].innerText).replace(/\,/g, ''));
                            if (!isNaN(amount)) {
                                Totalamount += amount;
                            }
                        }

                        if (pid !== null) {
                            Totalamount = Totalamount.toFixed(2);
                            Totalamount = formatNumber(Totalamount);
                            $("#" + pid + "l")[0].innerText = Totalamount;
                            $("#" + pid + "t")[0].value = Totalamount;
                            pDate = $("#" + pid + "d")[0].innerText;
                            pLevel = $("#" + pid + "ph")[0].innerText;
                            $("#" + pid + "a").hide();
                            $("#" + pid + "p").show();
                            PushData(pid, Totalamount, pDate, pLevel, 'P');
                        }
                        Id = parseInt(pid);
                        Totalamount = 0;
                        break;
                    }
                }
            }
        }

        function roundPercentage(value, decimals) {
            decimals = decimals || 0;
            return Number(Math.round(value + 'e' + decimals) + 'e-' + decimals);
        }

        //Empty DataSourse
        $scope.BudgetTrans = new kendo.data.DataSource({
            schema: {
                model: {
                    id: "id",
                    Date: "Date",
                    Amount: "Amount",
                    Status: "Status",
                    Level: "LevelId",
                    matterId: "MatterId",
                    CPI: "CPI"
                }
            }
        });

        //Function to insert/update changed data in datasource
        function PushData(labelid, textAmount, date, level, BudgetStatus) {
            textAmount = (formatNumber(textAmount));
            budgetObj = JSON.parse('{"id":' + labelid + ', "Date":"' + date + '",  "Amount":"' + textAmount + '", "Status":"' + BudgetStatus + '", "LevelId":"' + level + '", "MatterId":' + MatterId + ',"CPI":"N"}');
            //$scope.BudgetTrans.fetch(function () {
            $scope.BudgetTrans.pushUpdate(budgetObj);
            //})
        }

        function formatNumber(textAmount) {
            return textAmount.toString().replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1,')
        }

        //Save and submit button
        $scope.Save = function (id) {
            kendo.ui.progress($("#treelist"), true);
            localStorageService.add('saveflag', 'Y');
            localStorageService.add('saveInProgressFlag', 'Y');
            button = false;
            if (CompanyTypeCode == 'L') {
                if (val !== -2) {
                    var Amount1 = ($("#" + val + "t")[0].value);
                    ($("#" + val + "t")[0].value) = Amount1.replace(/\,/g, '');
                }
            }
            if (saveAmount === 1) {
                $("#" + val + "t").hide();
                $("#" + val + "l").show();
                if (isNaN($("#" + val + "t")[0].value) === true || $("#" + val + "t")[0].value === "") {
                    showLssNotification('Info', $scope.Labels.BudgetInvalidAmount, 'error');
                    $("#" + val + "t")[0].value = $("#" + val + "l")[0].innerText;
                }
                else if (parseFloat($("#" + val + "t")[0].value) > 99999999.99) {
                    textAmount = parseFloat($("#" + val + "t")[0].value);
                    textAmount = textAmount.toFixed(2);
                    textAmount = formatNumber(textAmount);
                    if (($("#" + val + "l")[0].innerText !== textAmount)) {
                        showLssNotification('Info', $scope.Labels.BudgetInvalidMaxAmount, 'error');
                        $("#" + val + "t")[0].value = $("#" + val + "l")[0].innerText;
                    }
                }
                else {
                    textAmount = parseFloat($("#" + val + "t")[0].value);
                    textAmount = textAmount.toFixed(2);
                    textAmount = formatNumber(textAmount);
                    if (($("#" + val + "l")[0].innerText !== textAmount)) {
                        $("#" + val + "a").hide();
                        $("#" + val + "p").show();
                        $("#" + val + "l")[0].innerText = textAmount;
                        textDate = $("#" + val + "d")[0].innerText;
                        PushData(val, textAmount, textDate, Level, 'P');
                        ParentAmountCal(val);
                    }
                    saveAmount = 0;
                    BudgetDataSave(id);
                }
            }
            else if (saveDate === 1) {
                $("#" + val + "nd").hide();
                $("#" + val + "d").show();
                textDate = ($("#" + val + "nd")[0].value);

                if (!(isValidDate(textDate))) {
                    $("#" + val + "nd")[0].value = $("#" + val + "d")[0].innerText;
                    showLssNotification('Info', $scope.Labels.BudgetInvalidDate, 'error');
                }
                else {
                    if (textDate == '') {
                        textDate = 'none';
                    }
                    if ($("#" + val + "d")[0].innerText !== textDate) {
                        $("#" + val + "d")[0].innerText = textDate;
                        textAmount = $("#" + val + "l")[0].innerText;
                        PushData(val, textAmount, textDate, Level, 'P');
                    }
                    saveDate = 0;
                    BudgetDataSave(id);
                }
            }
            else if (saveStatus === 1) {
                saveStatus = 0;
                BudgetDataSave(id);
            }
            else {
                BudgetDataSave(id);
            }
            $http({
                method: 'GET',
                cache: false,
                url: BudgetPrint,
                params: {
                    envId: Env,
                    matterId: MatterId,
                }
            }).success(function (data) {
                localStorageService.add("BudgetPrint", data);
                localStorageService.add('saveInProgressFlag', 'N');
                kendo.ui.progress($("#treelist"), false);
            }).error(function (data) {
                localStorageService.add('saveInProgressFlag', 'N');
                kendo.ui.progress($("#treelist"), false);
            });
        }

        function BudgetDataSave(id) {
            var status = "T";
            if ($("#" + parentId + "a")[0].innerText === "Consult") {
                BudgetRevStatus = "Consult";
                BudgetSubStatus = "Being Prepared";
            }
            else if ($("#" + parentId + "a")[0].innerText === "Agree") {
                BudgetRevStatus = "Agree";
                BudgetSubStatus = "Reviewed";
            }

            if (id === "Submit") {
                button = true;
                if (CompanyTypeCode === 'D') {
                    if ($("#" + parentId + "a")[0].innerText === "Pending") {
                        status = "F";
                        showLssNotification("", $scope.Labels.BudgetPendingReview, 'warning');
                    }
                }
            }

            BudgetSaveUrl = BudgetSave;
            reviewedBy = CompanyTypeCode === 'L' ? 0 : EmployeeId;

            if (BudgetData.TotalAmount != "undefined" || BudgetData.TotalAmount != "") {
                TotalBudgetAmount = BudgetData.TotalAmount;
            }

            if (status !== "F") {
                $scope.BudgetTrans.fetch(function () {
                    var BudgetData = JSON.stringify(this.data());
                    if (button === false) {
                        submitBudgetWithCheckForApproval(BudgetData)
                    }
                    else if (button === true) {
                        bootbox.dialog({
                            message: $scope.Labels.ConfirmBudgetSubmit,
                            title: "",
                            buttons: {
                                Yes: {
                                    label: $scope.lblCommon.lblCYes,
                                    callback: function () {
                                        submitBudgetWithCheckForApproval(BudgetData)
                                    }
                                },
                                NO: {
                                    label: $scope.lblCommon.lblCNo
                                }
                            }
                        });
                    }
                });
            }
        }

        function submitBudgetWithCheckForApproval(BudgetData) {
            $http({
                method: 'GET',
                cache: false,
                url: SearchApproverInChainAPI,
                params: {
                    approverEmployeeId: EmployeeId,
                }
            }).success(function (data) {
                if ((data && data.length > 0) && (data[0].ApprovalAmount < $scope.Total)) {
                    showLssNotification('Info', $scope.InsufficientApprovalAuthority, 'error');
                    sendMailToNextApprover(data[0].NextApproverEmail);

                    $.ajax({
                        url: updateAPIURLWithData(insertMatterEventsDueAPI, {
                            envId: Env,
                            matterId: MatterId,
                            claimantId: 0,
                            respPartyId: 0,
                            firmId: localStorageService.get("_firmId"),
                            adjusterId: 0,
                            dueDt: kendo.toString(currentDate, "MM/dd/yyyy HH:mm:ss"),
                            eventTypeId: 114,
                            nextEventTypeId: 114,
                            lastUpdatedBy: EmployeeId,
                            todoDescr: "Budget to be approved by next approver"
                        }),
                        type: 'POST',
                        success: function (data) {
                        },
                        error: function (data) {
                        }
                    });
                } else {
                    submitBudget(BudgetData);
                }
            }).error(function (data) {
            });
        }

        function sendMailToNextApprover(nextApproverMail) {
            var matterBudgetUrl = returnFullUrl('/Matter/Matter/MatterInfo/' + MatterId + ',' + localStorageService.get("_firmId"));
            var body = "A Budget Approval for the firm " + firmName + "is ready for your approval. " + "<a href='" + matterBudgetUrl + "' target='_blank' title='Please click here to view and approve'>Please click here to view and approve</a>";
            body += "<br><br>Matter ID: " + MatterId

            var FromEmailAddress = commonLssService.getEmailFromAddress(localStorageService.get("userProfileData").UserEmail);

            if (FromEmailAddress == "" || FromEmailAddress == "undefined") {
                showLssNotification('', "From Address is not available.", 'error');
                return;
            }

            if (FromEmailAddress !== "" && FromEmailAddress !== "undefined" && !commonLssService.isValidEmailAddress(FromEmailAddress)) {
                showLssNotification('', "Please contact System Administrator. From Address (" + FromEmailAddress + ") is invalid.", 'error');
                return;
            }

            if (nextApproverMail == "" || nextApproverMail == "undefined") {
                showLssNotification('', "To Address is not available.", 'error');
                return;
            }

            if (nextApproverMail !== "" && nextApproverMail !== "undefined" && !commonLssService.isValidEmailAddress(nextApproverMail)) {
                showLssNotification('', "Please contact System Administrator. To Address (" + nextApproverMail + ") is invalid.", 'error');
                return;
            }

            $.ajax({
                url: sendemailAPI,
                data: {
                    envId: Env,
                    strTo: nextApproverMail,
                    strFrom: localStorageService.get("userProfileData").UserEmail,
                    strCc: "",
                    strBcc: "",
                    strSubject: "LSS Budget ready for approval",
                    strBodyMsg: body,
                    matterId: localStorageService.get("_matterId"),
                    firmId: localStorageService.get("userProfileData").CompanyId,
                    lastUpdatedBy: localStorageService.get("userProfileData").EmployeeId
                },
                dataType: "json",
                async: true,
                success: function (result) {
                },
                error: function (result) {
                }
            });
        }

        function SendMailToManager() {
            var body = "The submitted Budget for  " + matterName + "(" + MatterId + ")" + " is more than threshold amount $" + $scope.ManagerThresholdBudget + ".";
            var subject = "Budget Notification For Matter Id " + MatterId;
            if (claimNumberFlag === 'Y') subject = "*" + claimNumber + "" + subject;
            var FromAdr = commonLssService.getEmailFromAddress(localStorageService.get("userProfileData").UserEmail);
            var NotesType = "Budget Exceed Note"

            $.ajax({
                url: SendMailToManagerAPI,
                data: {
                    envId: Env,
                    MatterId: MatterId,
                    Subject: subject,
                    Body: body,
                    FromAdr: FromAdr,
                    NotesType: NotesType
                },
                dataType: "json",
                async: false,
                success: function (result) {

                },
                error: function (result) {
                }
            });

        }


        function submitBudget(BudgetData) {
            var _budgetTypeId = $('#cmbBudgetType').data("kendoComboBox").value();
            $scope.hideLoading = true;
            $.ajax({
                url: BudgetSaveUrl,
                method: "POST",
                data: {
                    envId: Env,
                    matterId: MatterId,
                    reviwed: reviewedBy,
                    empId: EmployeeId,
                    budgetdata: BudgetData,
                    button: button,
                    LFEmail: LFEmail,
                    mattername: matterName,
                    claimNumber: claimNumber,
                    CompanyType: CompanyTypeCode,
                    version: version,
                    revStatus: BudgetRevStatus,
                    subStatus: BudgetSubStatus,
                    firmID: localStorageService.get("_firmId"),//LSS-970 Task
                    eventTypeID: localStorageService.get("EventTypeIdLive") == null ? 0 : localStorageService.get("EventTypeIdLive"),//LSS-970 Task
                    firmName: firmName,
                    budgetTypeId: _budgetTypeId
                },
                async: true,
                success: function (result) {
                    $scope.hideLoading = false;
                    var treelist = $("#treelist").data("kendoTreeList").dataSource;
                    treelist.read();
                    $scope.$apply();
                    $scope.BudgetTrans._data = [];
                    if (button === true && CompanyTypeCode === 'L') {
                        amount();
                        createBudgetChart();
                        $scope.Showbutton = false;
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                        //Lss-8504 start
                        result = result.split("|");
                        if ($scope.AutoBudgetApprovalIND == true && $scope.AutoBudgetApprovalAmount >= TotalBudgetAmount && CompanyTypeCode === 'L') {
                            showLssNotification('', "Budget has successfully submitted and autoapproved");
                            $scope.Showversionbutton = true;
                            status = $scope.SubmissionStatus;
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }
                        }
                        else

                            if (result[1].toLowerCase() == "false") {
                                showLssNotification('', $scope.Labels.BudgetSubmitSuccess + " Email Notification turned off." + '<br />' + '<br />' + result[2], 'warning');
                            }
                            else if (result[1].toLowerCase() == "true") {
                                if ((result[5].toLowerCase() == "false") && result[4] !== "") {
                                    showLssNotification('', $scope.Labels.BudgetSubmitSuccess + $scope.Labels.MsgUnableToSend + '<br />' + result[4], 'warning');
                                }
                                else if (result[0] == "" || result[0] == "none") {
                                    showLssNotification('', $scope.Labels.BudgetSubmitSuccess + " " + $scope.Labels.MsgUnableToSend + + '<br />' + '<br />' + result[2], 'warning');
                                }
                                else {
                                    showLssNotification('', $scope.Labels.BudgetSubmitSuccess + " A notification email has been sent to '" + result[3] + "' [" + result[0] + "]. " + '<br />' + '<br />' + result[2], 'warning');
                                }
                            }
                    }
                    else if (button === true && CompanyTypeCode === 'D') {
                        amount();
                        createBudgetChart();
                        $scope.Showbutton = false;
                        $scope.Showconsultbutton = true;
                        $scope.Shownotificationbutton = true;
                        result = result.split("|");
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                        var msg = $scope.Labels.MsgDocSubmit + " " + BudgetRevStatus + ". ";

                        if (result[3].toLowerCase() == "false" && result[9] == "") {
                            msg += " " + " Email send has been turned off." + '<br />' + '<br />'
                        }
                        else if (result[3].toLowerCase() == "false" && result[9] !== "") {
                            msg += " " + $scope.Labels.MsgUnableToSend + '<br/>' + result[9];
                        }
                        else {
                            msg += " A notification email has been sent to '" + result[6] + "' [" + result[0] + "]";
                        }

                        if (result[1] != "" && result[1] != null) {
                            msg += '<br />' + '<br />' + result[1];
                        }

                        if (result[12].toLowerCase() == "true") {
                            msg += " An email was sent to  '" + result[6] + "' [" + result[0] + "] with the document attached.";
                        }

                        if ((result[8].toLowerCase() == "true") && (result[7].toLowerCase() == "true")) {
                            msg += " An email was sent to  '" + result[4] + "' [" + result[5] + "] with the document attached.";
                        }
                        else {
                            if (result[2].toLowerCase() == "false") {
                                msg += " " + $scope.Labels.MsgEmailTurnedOff;
                            }
                            else if ((result[8].toLowerCase() == "false") && result[10] !== "") {
                                msg += " " + $scope.Labels.MsgMailNotSent + "<br/>" + result[10];
                            }
                            else if (result[8].toLowerCase() == "false") {
                                msg += " " + $scope.Labels.MsgMailNotSent;
                            }
                        }
                        showLssNotification('', msg, 'warning');
                        if ($scope.ManagerThresholdBudget < parseInt(TotalBudgetAmount) && $scope.ManagerThresholdBudget > 0 && $scope.SubmissionStatusMsg === "Agree") {
                            SendMailToManager()
                        }
                    }//Lss-8504 end
                    else {
                        amount();
                        createBudgetChart();
                        showLssNotification("", $scope.Labels.BudgetSaveSuccess, 'success');
                    }
                    if (result != "") {
                        if (CompanyTypeCode === 'L') {
                            if (result[2].trim() != "") {
                                var errorMessage = "<br/>" + result[2];
                                showLssMessage($scope.Labels.LegalSolutionsSuite, "Data Exchange Failed." + errorMessage, "warning", true);
                            }
                        }
                        else if (result[1].trim() != "") {
                            var errorMessage = "<br/>" + result[1];
                            showLssMessage($scope.Labels.LegalSolutionsSuite, "Data Exchange Failed." + errorMessage, "warning", true);
                        }
                    }
                },
                error: function (result) {
                    $scope.hideLoading = false;
                    $scope.$apply();
                    if (button === true) {
                        showLssNotification("", $scope.Labels.BudgetSaveSuccess, 'Error');
                    }
                    else {
                        showLssNotification("", $scope.Labels.BudgetSaveFailure, 'Error');
                    }
                }
            });
        }

        //Function for new version
        $scope.Version = function () {
            bootbox.dialog({
                message: $scope.Labels.ConfirmBudgetVersion,
                title: "",
                buttons: {
                    Yes: {
                        label: $scope.lblCommon.lblCYes,
                        callback: function () {
                            NewVersion();
                        }
                    },
                    NO: {
                        label: $scope.lblCommon.lblCNo
                    }
                }
            });
        }

        function NewVersion() {
            $.ajax({
                url: getbudgetnewVersion,
                data: {
                    envId: Env,
                    matterId: MatterId,
                    empId: EmployeeId,
                    companyType: CompanyTypeCode,
                    status: status
                },
                async: false,
                success: function (result) {
                    if (result != "" && result != null) {
                        showLssNotification('', result, 'warning');
                    }
                    amount();
                    createBudgetChart();
                    var treelist = $("#treelist").data("kendoTreeList").dataSource;

                    treelist.read();
                    $scope.Showbutton = true;
                    $scope.Showversionbutton = false;
                    $scope.Showconsultbutton = false;
                    $scope.SubmissionStatus = "Being Prepared";
                    $scope.SubmissionStatusMsg = $scope.SubmissionStatus;
                    status = $scope.SubmissionStatus;
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                }
            });
        }

        //Function for Print
        $scope.Print = function () {
            if (localStorageService.get('saveInProgressFlag') != 'Y') {
                var budgetdata = localStorageService.get("BudgetPrint");
                if (budgetdata !== null) {
                    PrintBudget(budgetdata);
                }
            }
        }

        function PrintBudget(data) {
            var printWindow = window.open('', '', 'menubar=0,location=0,status=1,scrollbars=1,left=250,height=500,width=700');
            printWindow.document.write('<html><head><title></title>');
            printWindow.document.write('</head><body >');
            printWindow.document.write(BudgetdetailHeader(data));
            printWindow.document.write(BudgetHeader(data));
            printWindow.document.write(Budget(data));
            printWindow.document.write('</body></html>');
            printWindow.document.close();
            printWindow.print();
        }

        function BudgetdetailHeader(data) {
            tbl = document.createElement('table');
            tbl.style.width = '100%';

            tr = tbl.insertRow();
            tr.setAttribute('style', 'font-size:10px;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
            td = tr.insertCell();
            td.appendChild(document.createTextNode('Matter ID:'));
            td.setAttribute('colspan', '2');
            td.style.fontWeight = 'bold';

            td = tr.insertCell();
            td.appendChild(document.createTextNode(MatterId));
            td.setAttribute('colspan', '6');
            td.style.textAlign = 'left';

            td = tr.insertCell();
            td.appendChild(document.createTextNode('Budget:'));
            td.setAttribute('colspan', '2');
            td.style.fontWeight = 'bold';

            td = tr.insertCell();
            td.appendChild(document.createTextNode(version));
            td.setAttribute('colspan', '6');
            td.style.textAlign = 'left';

            tr = tbl.insertRow();
            tr.setAttribute('style', 'font-size:10px;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
            td = tr.insertCell();
            td.appendChild(document.createTextNode('Matter Name:'));
            td.setAttribute('colspan', '2');
            td.style.fontWeight = 'bold';

            td = tr.insertCell();
            td.appendChild(document.createTextNode(matterName));
            td.setAttribute('colspan', '6');
            td.style.textAlign = 'left';

            td = tr.insertCell();
            td.appendChild(document.createTextNode('Date:'));
            td.setAttribute('colspan', '2');
            td.style.fontWeight = 'bold';

            td = tr.insertCell();
            td.appendChild(document.createTextNode(date));
            td.setAttribute('colspan', '6');
            td.style.textAlign = 'left';

            tr = tbl.insertRow();
            td = tr.insertCell();
            td.appendChild(document.createElement("HR"));
            td.setAttribute('colspan', '17');

            tr = tbl.insertRow();

            td = tr.insertCell();
            td.setAttribute('colspan', '16');

            return tbl.outerHTML;
        }

        function BudgetHeader(data) {
            tbl = document.createElement('table');
            tbl.style.width = '100%';
            tbl.style.borderCollapse = 'collapse';

            tr = tbl.insertRow();
            tr.setAttribute('style', 'font-size:20px;font-weight:bold;text-align: center;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
            td = tr.insertCell();
            td.setAttribute('colspan', '16');
            td.appendChild(document.createTextNode('Budget'));

            tr = tbl.insertRow();
            tr.setAttribute('style', 'font-size:20px;font-weight:bold;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
            td = tr.insertCell();
            td.setAttribute('colspan', '16');
            td.appendChild(document.createTextNode('Summary'));

            var tr = tbl.insertRow();
            tr.style.border = '1px solid black';
            tr.setAttribute('style', 'font-size:10px;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
            var td = tr.insertCell();
            td.setAttribute('colspan', '16');
            td.appendChild(document.createTextNode(data.matter[0].Descrip));

            for (var i = 1; i >= 0; i--) {
                tr = tbl.insertRow();
                tr.style.border = '1px solid black';
                tr.setAttribute('style', 'font-size:10px;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
                td = tr.insertCell();
                td.setAttribute('colspan', '4');
                td.style.border = '1px solid black';
                td = tr.insertCell();
                td.appendChild(document.createTextNode(data.fee[i].Descrip));
                td.setAttribute('colspan', '8');
                td.style.border = '1px solid black';
                td = tr.insertCell();
                td.appendChild(document.createTextNode("$" + data.fee[i].Amount));
                td.setAttribute('colspan', '5');
                td.style.border = '1px solid black';
            }

            tr = tbl.insertRow();
            tr.style.border = '1px solid black';
            tr.setAttribute('style', 'font-size:10px;font-weight:bold;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
            td = tr.insertCell();
            td.setAttribute('colspan', '4');
            td.style.border = '1px solid black';
            td = tr.insertCell();
            td.appendChild(document.createTextNode('Total'));
            td.setAttribute('colspan', '8');
            td.style.border = '1px solid black';
            td = tr.insertCell();
            td.appendChild(document.createTextNode("$" + data.matter[0].Amount));
            td.setAttribute('colspan', '5');
            td.style.border = '1px solid black';
            return tbl.outerHTML;

        }

        function Budget(data) {
            tbl = document.createElement('table');
            tbl.style.width = '100%';

            tr = tbl.insertRow();
            tr.setAttribute('style', 'font-size:20px;font-weight:bold;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
            td = tr.insertCell();
            td.setAttribute('colspan', '16');
            td.appendChild(document.createTextNode('Details'));

            tr = tbl.insertRow();
            td = tr.insertCell();
            td.setAttribute('colspan', '2');
            td = tr.insertCell();
            td.appendChild(document.createElement("HR"));
            td.setAttribute('colspan', '15');

            var phaselength = data.phase.length;
            var tasklength = data.task.length;
            var taskdetaillength = data['task-details'].length;
            for (var i = 0; i <= 1; i++) {
                tr = tbl.insertRow();
                tr.setAttribute('style', 'font-size:16px;font-weight:bold;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;')
                var td = tr.insertCell();
                td.setAttribute('colspan', '2');

                td = tr.insertCell();
                td.appendChild(document.createTextNode(data.fee[i].Descrip));
                td.setAttribute('colspan', '12');

                td = tr.insertCell();
                td.appendChild(document.createTextNode(data.fee[i].Projected_Completion_Dt));

                td = tr.insertCell();
                td.appendChild(document.createTextNode("$" + data.fee[i].Amount));

                tr = tbl.insertRow();
                td = tr.insertCell();
                td.setAttribute('colspan', '2');
                td = tr.insertCell();
                td.appendChild(document.createElement("HR"));
                td.setAttribute('colspan', '15');

                for (var j = 0; j < phaselength; j++) {
                    if (data.fee[i].Row_Id == data.phase[j].Band_Id) {
                        tr = tbl.insertRow();
                        tr.setAttribute('style', 'font-size:10px;font-weight:bold;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;')
                        td = tr.insertCell();
                        td.setAttribute('colspan', '3');

                        td = tr.insertCell();
                        td.appendChild(document.createTextNode('Phase'));
                        td.setAttribute('colspan', '3');

                        td = tr.insertCell();
                        td.appendChild(document.createTextNode(data.phase[j].Cd));
                        td.setAttribute('colspan', '3');

                        td = tr.insertCell();
                        td.appendChild(document.createTextNode(data.phase[j].Descrip));
                        td.setAttribute('colspan', '5');

                        td = tr.insertCell();
                        td.appendChild(document.createTextNode(data.phase[j].Projected_Completion_Dt));

                        td = tr.insertCell();
                        td.appendChild(document.createTextNode("$" + data.phase[j].Amount));

                        for (var k = 0; k < tasklength; k++) {

                            if (data.phase[j].Row_Id == data.task[k].Band_Id) {
                                tr = tbl.insertRow();
                                tr.setAttribute('style', 'font-size:10px;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;')
                                td = tr.insertCell();
                                td.setAttribute('colspan', '4');

                                td = tr.insertCell();
                                td.appendChild(document.createTextNode('Task'));
                                td.setAttribute('colspan', '3');

                                td = tr.insertCell();
                                td.appendChild(document.createTextNode(data.task[k].Cd));
                                td.setAttribute('colspan', '3');

                                td = tr.insertCell();
                                td.appendChild(document.createTextNode(data.task[k].Descrip));
                                td.setAttribute('colspan', '4');

                                td = tr.insertCell();
                                td.appendChild(document.createTextNode(data.task[k].Projected_Completion_Dt));

                                td = tr.insertCell();
                                td.appendChild(document.createTextNode("$" + data.task[k].Amount));

                                for (var l = 0; l < taskdetaillength; l++) {

                                    if (data.task[k].Row_Id === data['task-details'][l].Band_Id) {
                                        tr = tbl.insertRow();
                                        tr.setAttribute('style', 'font-size:10px;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;')
                                        td = tr.insertCell();
                                        td.setAttribute('colspan', '8');

                                        td = tr.insertCell();
                                        td.appendChild(document.createTextNode(data['task-details'][l].Descrip));
                                        td.setAttribute('colspan', '6');

                                        td = tr.insertCell();
                                        td.appendChild(document.createTextNode(data['task-details'][l].Projected_Completion_Dt));

                                        td = tr.insertCell();
                                        td.appendChild(document.createTextNode("$" + data['task-details'][l].Amount));
                                    }
                                }
                            }
                        }
                    }
                }

                tr = tbl.insertRow();
                td = tr.insertCell();
                td.setAttribute('colspan', '2');
                td = tr.insertCell();
                td.appendChild(document.createElement("HR"));
                td.setAttribute('colspan', '15');
            }

            return tbl.outerHTML;
        }

        function CloseBudgetWindow() {
            localStorageService.add("cDirty", 'false');
            $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
            amount();
            createBudgetChart();
            var treelist = $("#treelist").data("kendoTreeList").dataSource;
            treelist.read();
            var status = $scope.SubmissionStatus;
            if (status === "Being Prepared" && CompanyTypeCode === 'L') {
                $scope.Showbutton = true;
                $scope.Showconsultbutton = false;
                $scope.Showversionbutton = false;
            }
            else if (CompanyTypeCode === 'L' && status === "Reviewed") {
                $scope.Showconsultbutton = false;
                $scope.Showversionbutton = true;
                $scope.Showbutton = false;
            }
            else if (status === "Under Review" && CompanyTypeCode === 'D') {
                $scope.Showbutton = true;
                $scope.Showconsultbutton = false;
                $scope.Showversionbutton = false;
            }
            else if (CompanyTypeCode === 'D' && status === "Reviewed") {
                $scope.Showconsultbutton = true;
                $scope.Showversionbutton = false;
                $scope.Showbutton = false;
            }
            else {
                $scope.Showconsultbutton = false;
                $scope.Showversionbutton = false;
                $scope.Showbutton = false;
            }
            var currentPageTemplate = $route.current.templateUrl;
            $templateCache.remove(currentPageTemplate);
            $route.reload();
        }

        //Close button event
        $scope.Close = function () {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                bootbox.dialog({
                    message: "Do you want to exit without saving?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                CloseBudgetWindow();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                            callback: function () {
                                localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }
            else {
                CloseBudgetWindow();
            }
        }

        function BudgetStatus(colName) {
            var textAmount;
            var textDate;
            var value = buttonId;
            var stat;
            var statDesc;
            var count = 0;
            var status = "";
            var levelValue = "";
            saveStatus = 1;
            var buttonstat = null;
            var currentButtonId = buttonId;
            count = document.getElementsByName(buttonId).length;

            //For matter level node Status in not clickable
            if (buttonId !== parentId && buttonstat != "read") {
                localStorageService.add("cDirty", 'true')
                if ($("#" + buttonId + "a")[0].innerText === "Pending" || $("#" + buttonId + "a")[0].innerText === "Consult") {
                    statDesc = "Agree";
                    stat = 'A';
                }
                else if ($("#" + buttonId + "a")[0].innerText === "Pending" || $("#" + buttonId + "a")[0].innerText === "Agree") {
                    statDesc = "Consult";
                    stat = 'C';
                }

                $("#" + buttonId + "a")[0].innerText = statDesc;
                textAmount = $("#" + buttonId + "l")[0].innerText;
                textDate = $("#" + buttonId + "d")[0].innerText;
                levelValue = $("#" + buttonId + "ph")[0].innerText;
                PushData(buttonId, textAmount, textDate, levelValue, stat);

                for (j = 0; j < 4; j++) {

                    for (i = 0; i < length; i++) {
                        if (data[i].id === value) {
                            pid = data[i].parentId;
                            childcount = document.getElementsByName(pid).length;

                            for (i = 2; i < childcount; i += 3) {
                                if (document.getElementsByName(pid)[i].innerText === "Pending") {
                                    stat = "P";
                                    statDesc = "Pending";
                                    break;
                                }
                                else if (document.getElementsByName(pid)[i].innerText === "Consult") {
                                    stat = "C";
                                    statDesc = "Consult";
                                    status = "Consult";
                                    if (i === childcount - 1) {
                                        break;
                                    }
                                }
                                else {
                                    stat = "A";
                                    statDesc = "Agree";
                                    if (i === childcount - 1 && status === "Consult") {
                                        stat = "C";
                                        statDesc = "Consult";
                                        break;
                                    }
                                }
                            }
                            if (pid !== null) {
                                $("#" + pid + "a")[0].innerText = statDesc;
                                pDate = $("#" + pid + "d")[0].innerText;
                                pLevel = $("#" + pid + "ph")[0].innerText;
                                Totalamount = $("#" + pid + "l")[0].innerText;
                                PushData(pid, Totalamount, pDate, pLevel, stat);
                            }

                            value = parseInt(pid);
                            break;
                        }

                        if (data[i].parentId == currentButtonId) {
                            $("#" + data[i].id + "a")[0].innerText = $("#" + currentButtonId + "a")[0].innerText;
                            pDate = $("#" + data[i].id + "d")[0].innerText;
                            pLevel = $("#" + data[i].id + "ph")[0].innerText;
                            Totalamount = $("#" + data[i].id + "l")[0].innerText;
                            PushData(data[i].id, Totalamount, pDate, pLevel, stat);
                        }
                    }
                }
            }

            //used for global level update
            if (buttonId == parentId && flag == "Y") {
                if ($("#" + buttonId + "a")[0].innerText === "Pending" || $("#" + buttonId + "a")[0].innerText === "Agree") {
                    statDesc = "Consult";
                    stat = 'C';
                }
                else if ($("#" + buttonId + "a")[0].innerText === "Consult") {
                    statDesc = "Agree";
                    stat = 'A';
                }

                for (i = 0; i < globalUpdateId.length; i++) {
                    $("#" + globalUpdateId[i] + "a")[0].innerText = statDesc;
                    pDate = $("#" + globalUpdateId[i] + "d")[0].innerText;
                    pLevel = $("#" + globalUpdateId[i] + "ph")[0].innerText;
                    Totalamount = $("#" + globalUpdateId[i] + "l")[0].innerText;
                    PushData(globalUpdateId[i], Totalamount, pDate, pLevel, stat);
                }
            }

            if ($("#" + parentIdFee + "a")[0].innerText === "Agree") {
                for (i = 0; i < globalUpdateFeeId.length; i++) {
                    $("#" + globalUpdateFeeId[i] + "a")[0].innerText = "Agree";
                    pDate = $("#" + globalUpdateFeeId[i] + "d")[0].innerText;
                    pLevel = $("#" + globalUpdateFeeId[i] + "ph")[0].innerText;
                    Totalamount = $("#" + globalUpdateFeeId[i] + "l")[0].innerText;
                    PushData(globalUpdateFeeId[i], Totalamount, pDate, pLevel, stat);
                }
            }

            if ($("#" + parentIdExp + "a")[0].innerText === "Agree") {
                for (i = 0; i < globalUpdateExpId.length; i++) {
                    $("#" + globalUpdateExpId[i] + "a")[0].innerText = "Agree";
                    pDate = $("#" + globalUpdateExpId[i] + "d")[0].innerText;
                    pLevel = $("#" + globalUpdateExpId[i] + "ph")[0].innerText;
                    Totalamount = $("#" + globalUpdateExpId[i] + "l")[0].innerText;
                    PushData(globalUpdateExpId[i], Totalamount, pDate, pLevel, stat);
                }
            }
        }

        //Notification
        $("#BudgetNotification").kendoWindow({
            height: "60%",
            title: $scope.Labels.lblBudgetNotifOpt,
            visible: false,
            modal: true,
            width: "50%"
        }).data("kendoWindow");

        $scope.Notification = function () {
            //to get Budget Notification data on page load
            $.ajax({
                url: getNotificationDataDiv,
                data: {
                    envId: Env,
                    matter: MatterId,
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    BudgetLevelCd = result.BudgetLevelCd;
                    BudgetNotificationInd = result.BudgetNotificationLevelCd;
                    EmailInd = result.EmailNotifyInd;
                    ThresholdPercent = result.ThresholdPercent;
                }
            });

            //Datasource for Budget Level
            if (BudgetLevelCd === "M") {
                $scope.BudgetLevel = [
                    {
                        level: "Matter Level Budget", levelind: "M"
                    },
                ]
            }
            else {
                $scope.BudgetLevel = [
                    {
                        level: "Matter Level Budget", levelind: "M"
                    },
                    {
                        level: "Phase Level Budget", levelind: "P"
                    }
                ]
            }

            if (EmailInd === "Y")
                $('#EmailInd').prop('checked', true);

            else
                $('#EmailInd').prop('checked', false);


            if (ThresholdPercent !== null || ThresholdPercent !== undefined) {
                ThresholdPercent = ThresholdPercent * 100;
            }
            else {
                ThresholdPercent = 75;
            }

            if (ThresholdPercent === 0) {
                ThresholdPercent = 75;
            }

            $("#BudgetLevel").kendoDropDownList({
                dataTextField: "level",
                dataValueField: "levelind",
                dataSource: $scope.BudgetLevel,
                change: Budgetfunction

            });

            var Budgetdropdownlist = $("#BudgetLevel").data("kendoDropDownList");
            Budgetdropdownlist.select(function (dataItem) {
                return dataItem.levelind === BudgetNotificationInd;
            });

            $("#ThresholdLevel").kendoDropDownList({

                dataTextField: "threshold",
                dataValueField: "threshold",
                change: Thresholdfunction
            });


            var dropdownlist = $("#ThresholdLevel").data("kendoDropDownList");
            for (i = 5; i <= 100; i = i + 5) {
                dropdownlist.dataSource.add({
                    threshold: i
                });
            }

            dropdownlist.select(function (dataItem) {
                return dataItem.threshold === ThresholdPercent;
            });

            var window = $("#BudgetNotification").data("kendoWindow");
            window.center();
            window.open();
        }


        if ($scope.ShowBudgetDocList) {
            $scope.BudgetDocsGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Panel Budget Documents Grid Export', 'BudgetDocsGrid'));

            $scope.BudgetDocsGridOptions.dataSource = new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: function (options) {
                        $.ajax({
                            url: getBudgetDocumetsAPI,
                            contentType: 'application/json; charset=utf-8',
                            data: {
                                iEnvId: Env,
                                iMatterId: MatterId
                            },
                            dataType: "json",
                            cache: false,
                            success: function (result) {
                                var BudgetDoc = [];
                                for (var i = 0; i < result.length; i++) {
                                    if (result[i].DocmanName != "") {
                                        BudgetDoc.push(result[i]);
                                    }
                                }
                                options.success(BudgetDoc);
                            }
                        });
                    }
                },
                pageSize: $scope.BudgetDocsGridOptions.pageable.pageSize,
                schema: {
                    model: {
                        id: "DocmanId",
                        fields: {
                            DocmanName: { type: "string" },
                            UploadedName: { type: "string" },
                            FileSize: { type: "string" },
                            UploadedDt: { type: "string" },
                            DocmanId: { type: "number" },
                        }
                    }
                }
            });
            $scope.BudgetDocsGridOptions.columns = [
                { field: "DocmanName", title: $scope.Labels.lblDocumentName, width: 200, template: '<a href="##" ng-click="OpenBudgetDoc(#=DocmanId#)">#=DocmanName#</a>' },
                { field: "UploadedName", title: $scope.Labels.lblUploadedBy },
                //{ field: "FileSize", title: 'File Size'},
                { field: "UploadedDt", title: $scope.Labels.lblUploadedDate },
                //{ field: "", title: "" ,width: 200, template: '<a href="##" ng-click="OpenBudgetDoc(#=DocmanId#)">Download</a>'}

            ];
        }
        $scope.OpenBudgetDoc = function (DocmanId) {
            $http({
                method: 'GET',
                cache: false,
                url: "" + openInvoiceDocumentAPI + "?iEnvId=" + profileData.EnvId + "&iDocManId=" + DocmanId + "&iVersionNum=" + '1' + "&DocManFileDetailsId=0",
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
                //info[0].replace(/^^/g, ' ');
                var filename = info[0].split("^^").join(" ").replace(/&/gi, '(').replace(/!/gi, ')').replace(/%/gi, ',') || 'download.bin';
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
                    var urlCreator = webkitURL;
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

        $('#EmailInd').change(function () {
            EmailInd = $('#EmailInd')[0].checked;
            EmailInd = EmailInd === false ? "N" : "Y";
            ThresholdPercent = ThresholdPercent / 100;
            UpdataBudgetNotificationdata();
        });

        function Thresholdfunction(arg) {
            ThresholdPercent = this.value() / 100;
            UpdataBudgetNotificationdata();
        }


        function Budgetfunction(arg) {
            BudgetLevelCd = this.value();
            ThresholdPercent = ThresholdPercent / 100;
            UpdataBudgetNotificationdata();
        }

        function UpdataBudgetNotificationdata() {
            $.ajax({
                url: updateBudgetNotificationDataDiv,
                data: {
                    envId: Env,
                    matterId: MatterId,
                    budgetLevelCd: BudgetLevelCd,
                    emailInd: EmailInd,
                    thresholdPercent: ThresholdPercent,
                    employeeId: EmployeeId
                },
                dataType: "json",
                async: false,
                success: function (result) {

                }
            });

        }

        //function for add button click
        var treelist = $("#treelist").data("kendoTreeList");
        treelist.table.on("click", ".addbutton", insertRow);

        function ExpandRow(treeList, dataItem) {
            var row = treeList.content.find("tr[data-uid=" + dataItem.uid + "]");
            if (row) {
                treelist.expand(row);
                if (dataItem.parentId) {
                    var parentNode = treelist.dataSource.parentNode(dataItem);
                    ExpandRow(treeList, parentNode)
                }
            }
        }

        function insertRow(e) {
            var status = $scope.SubmissionStatus;
            if (CompanyTypeCode === 'L' && status === "Being Prepared") {
                taskId = parseInt(e.target.id);

                $scope.currentRow = $(this).closest("tr");

                $http({
                    method: 'GET',
                    cache: false,
                    url: insertTaskDetail,
                    params: {
                        envId: Env,
                        taskId: taskId,
                        matterId: MatterId,
                        updateBy: EmployeeId
                    }

                }).success(function (data) {

                    setTimeout(function () {
                        var treelist = $("#treelist").data("kendoTreeList");
                        treelist.dataSource.read();
                    }, 1000);

                }).error(function (data) {

                });
            }
        };


        //function for remove Fee task and Expense task
        treelist.table.on("click", ".deletebutton", deleteRow);
        function deleteRow(e) {
            var status = $scope.SubmissionStatus;
            if (CompanyTypeCode === 'L' && status === "Being Prepared") {
                taskId = parseInt(e.target.id);

                $scope.currentRow = $(this).closest("tr").prev('tr');

                $http({
                    method: 'GET',
                    cache: false,
                    url: deleteTaskDetail,
                    params: {
                        envId: Env,
                        taskId: taskId,
                        updateBy: EmployeeId
                    }
                }).success(function (data) {
                    var treelist = $("#treelist").data("kendoTreeList").dataSource;
                    treelist.read();
                }).error(function (data) {
                });
            }
        }

        //Kendo Modal window
        $("#Fees").kendoWindow({
            height: "90%",
            title: $scope.Labels.BudgetTaskTitle,
            visible: false,
            modal: true,
            width: "65%"
        }).data("kendoWindow");

        //on click of description link
        treelist.table.on("click", ".taskdetaildesc", opendialog);

        function opendialog(e) {
            var status = $scope.SubmissionStatus;
            taskId = parseInt(e.target.id);
            $scope.DisplayWarning = false;
            if ($scope.DisplayWarning) {
                $('#lblWarning').css('display', 'none');
            }
            $scope.BudgetTaskTrans.data([]);
            TaskDetail();
            var grid = $("#grid").data("kendoGrid").dataSource
            grid.read();
            if (CompanyTypeCode === 'D' || status !== "Being Prepared") {
                $('#savetask').addClass("k-state-disabled");
                $("#txtDescription").prop('disabled', true);
                $("#txtDate").prop('disabled', true);
                $("#textarea").prop('disabled', true);

                $("#txtExpAmt").prop('disabled', true);
                $("#txtExpDescription").prop('disabled', true);
                $("#txtExpDate").prop('disabled', true);
                $("#textExparea").prop('disabled', true);
            }

            var window = $("#Fees").data("kendoWindow");
            window.center();
            window.open();
        }

        //Function to populate description,date on page load
        function TaskDetail(e) {
            $.ajax({
                url: getBudgetTaskDetail,
                data: {
                    envId: Env,
                    parenttaskId: taskId
                },
                async: false,
                success: function (result) {
                    $("#textarea")[0].value = result.Table[0].Long_Desc;
                    $("#txtDate")[0].value = result.Table[0].Projected_Completion_Dt;
                    $("#txtDescription")[0].value = result.Table[0].Short_Desc;
                },
                error: function (result) {
                }
            });
        }

        //TaskGridDataSource
        var GridTaskdataSource = new kendo.data.DataSource({
            transport: {
                read: {
                    url: getTaskDetailData,
                    dataType: "json"
                },
                parameterMap: function (options, operation) {
                    if (operation === "read") {
                        return {
                            iEnvId: Env,
                            taskId: taskId
                        }
                    }
                }
            }
        });

        //Task Grid
        $("#grid").kendoGrid({
            dataSource: GridTaskdataSource,
            change: taskgridchange,
            dataBound: taskgriddatabound,
            columns: [{
                field: "id",
                title: " ",
                hidden: true
            }, {
                field: "Category",
                title: $scope.Labels.BudgetTaskGridCategory,
                width: "120px"
            }, {
                field: "Hours",
                title: $scope.Labels.BudgetTaskGridHours,
                template: " <input type='number' min='0'  id='#:id #' value='#= Hours #' class='k-textbox textbox tasktext'/>",
                width: "120px"
            }, {
                field: "CurrentRate",
                title: $scope.Labels.BudgetTaskGridBlendedrate,
                width: "120px"
            },
            {
                field: "Amount",
                title: $scope.Labels.BudgetTaskGridAmount,
                width: "120px"
            },
            {
                field: "Code",
                title: "Code",
                hidden: true
            }]
        });

        //Grid databound
        function taskgriddatabound(kendoEvent) {
            tasklength = kendoEvent.sender.dataSource._data.length;
            taskdata = kendoEvent.sender.dataSource._data;
            if (CompanyTypeCode === "L") {
                angular.forEach(taskdata, function (value, key) {

                    if (parseFloat(value.Blendedrate) !== parseFloat(value.CurrentRate)) {
                        $scope.DisplayWarning = true;
                        PushTaskDataforFee(value.id, value.Hours, value.CurrentRate, value.Code);
                    }
                });

                if ($scope.DisplayWarning) {
                    $('#lblWarning').css('display', 'block');
                }
                else {
                    $('#lblWarning').css('display', 'none');
                }
            }
        }

        //on griddatachange
        function taskgridchange(arg) {
        }

        //Fired on textchange of taskgrid
        var taskgrid = $("#grid").data("kendoGrid");
        taskgrid.table.on("change", ".tasktext", insertTask);

        function insertTask(e) {

            var taskGridCode;
            taskGridId = e.target.id;
            taskGridId = parseInt(taskGridId);

            for (i = 0; i < tasklength; i++) {
                if (taskdata[i].id === taskGridId) {
                    taskGridHours = $("#" + taskGridId)[0].value;
                    taskGridBlendedrate = taskdata[i].CurrentRate;
                    taskGridCode = taskdata[i].Code;

                    if ($("#" + taskGridId)[0].value > 0) {
                        PushTaskDataforFee(taskGridId, taskGridHours, taskGridBlendedrate, taskGridCode);
                    }
                    else {
                        $("#" + taskGridId)[0].value = taskdata[i].Hours;
                    }
                    break;
                }
            }
        }

        //Empty DataSourse
        $scope.BudgetTaskTrans = new kendo.data.DataSource({
            schema: {
                model: {
                    id: "id",
                    Hours: "Hours",
                    Blendedrate: "Blendedrate",
                    Code: "Code"
                }
            }
        });

        //Function to insert/update changed data in datasource
        function PushTaskDataforFee(taskGridId, taskGridHours, taskGridBlendedrate, taskGridCode) {
            budgetTaskObj = JSON.parse('{"id":' + taskGridId + ', "Hours":"' + taskGridHours + '", "Blendedrate":"' + taskGridBlendedrate + '", "Code":"' + taskGridCode + '"}');
            $scope.BudgetTaskTrans.fetch(function () {
                $scope.BudgetTaskTrans.pushUpdate(budgetTaskObj);
            })
        }

        //fired on click of save button
        $("#savetask").click(function () {
            var status = $scope.SubmissionStatus;
            if (CompanyTypeCode === 'L' && status === "Being Prepared") {
                var FeetextDate = $("#txtDate")[0].value;
                var FeeshortDes = $("#txtDescription")[0].value.toLowerCase();
                var FeelongDes = $("#textarea")[0].value;

                if (FeeshortDes === "") {
                    bootbox.alert({ message: $scope.Labels.PLNBG_ValidShortDesc, title: "Alert" })
                    return;
                }

                if (FeetextDate === "") {
                    bootbox.alert({ message: $scope.Labels.BudgetInvalidDate, title: "Alert" });
                    return;
                }
                if (FeeshortDes === "short description") {
                    FeeshortDes = "description";
                }

                if (!(isValidDate(FeetextDate))) {
                    FeetextDate = "none";
                    showLssNotification('Info', $scope.Labels.BudgetInvalidDate, 'error');
                }

                if ((isValidDate(FeetextDate))) {
                    $scope.BudgetTaskTrans.fetch(function () {
                        var BudgettaskData = JSON.stringify(this.data());
                        $("#grid").data("kendoGrid").dataSource._data
                        $scope.tempData = this.data();
                        $scope.fsum = 0.00;
                        var flag = true;

                        $scope.commonIDs = [];
                        $scope.fsum1 = 0;
                        $scope.fsum2 = 0;
                        angular.forEach($("#grid").data("kendoGrid").dataSource._data, function (value, key) {
                            angular.forEach($scope.tempData, function (value1, key1) {
                                if (value.id == value1.id) {
                                    $scope.commonIDs.push({ "id": value.id });
                                    $scope.fsum1 += value1.Blendedrate * value1.Hours;
                                }
                            });
                        });

                        angular.forEach($("#grid").data("kendoGrid").dataSource._data, function (value, key) {
                            var checkedBoxesData = $filter('filter')($scope.commonIDs, {
                                'id': value.id
                            });

                            if (checkedBoxesData.length == 0) {
                                $scope.fsum2 += value.Blendedrate * value.Hours;
                            }
                        });

                        $scope.fsum = $scope.fsum1 + $scope.fsum2;

                        console.log(parseFloat($scope.fsum).toFixed(2));

                        $scope.BudgettaskData = BudgettaskData;
                        $scope.taskId = taskId;
                        $scope.shortDesc = FeeshortDes;//"1281task"
                        $scope.FeetextDate = FeetextDate;//1281d

                        $.ajax({
                            url: saveBudgettaskDetail,
                            data: {
                                envId: Env,
                                matterId: MatterId,
                                budgetTask: BudgettaskData,
                                empId: EmployeeId,
                                shortdescription: FeeshortDes,
                                date: FeetextDate,
                                longdescription: FeelongDes,
                                parenttaskId: taskId
                            },
                            async: false,
                            success: function (result) {
                                $scope.hideLoading = false;
                                var window = $("#Fees").data("kendoWindow");

                                $("#" + $scope.taskId + "task")[0].innerText = $scope.shortDesc;
                                $("#" + $scope.taskId + "d")[0].innerText = $scope.FeetextDate;
                                $("#" + $scope.taskId + "l")[0].innerText = parseFloat($scope.fsum).toFixed(2);
                                $("#" + $scope.taskId + "t")[0].value = parseFloat($scope.fsum).toFixed(2);
                                $scope.BudgetTransfiltered = [];
                                PushData($scope.taskId, parseFloat($scope.fsum).toFixed(2), $scope.FeetextDate, 'Detail', 'P');
                                ParentAmountCal($scope.taskId);

                                window.close();

                            },

                            error: function (result) {
                                $scope.hideLoading = false;
                                var window = $("#Fees").data("kendoWindow");
                                window.close();
                            }
                        });
                    });
                }
            }
        });

        $("#closetask").click(function () {
            var window = $("#Fees").data("kendoWindow");
            window.close();
        });

        //For Expense task
        treelist.table.on("click", ".taskdetaildescExp", opendialogExp);

        $("#Expense").kendoWindow({
            height: "60%",
            title: $scope.Labels.BudgetTaskTitle,
            visible: false,
            modal: true,
            width: "90%"
        }).data("kendoWindow");

        function opendialogExp(e) {
            var status = $scope.SubmissionStatus;
            taskId = parseInt(e.target.id);

            $scope.taskIdE = taskId;
            if (CompanyTypeCode === 'D' || status !== "Being Prepared") {
                $('#saveExptask').addClass("k-state-disabled");
            }
            ExpTaskDetail();

            var window = $("#Expense").data("kendoWindow");
            window.center();
            window.open();
        }

        function ExpTaskDetail(e) {
            $.ajax({
                url: getBudgetTaskDetail,
                data: {
                    envId: Env,
                    parenttaskId: taskId
                },
                async: false,
                success: function (result) {
                    $("#txtExpAmt")[0].value = result.Table[0].Budget_Amt;
                    $("#textExparea")[0].value = result.Table[0].Long_Desc;
                    $("#txtExpDate")[0].value = result.Table[0].Projected_Completion_Dt;
                    $("#txtExpDescription")[0].value = result.Table[0].Short_Desc;
                },
                error: function (result) {
                }
            });
        }

        //fired on click of Exp Save button
        $("#saveExptask").click(function () {
            localStorageService.add('saveflag', 'Y');
            var status = $scope.SubmissionStatus;
            if (CompanyTypeCode === 'L' && status === "Being Prepared") {
                var expAmt = parseFloat($("#txtExpAmt")[0].value);
                if (isNaN(expAmt) !== true || expAmt === "") {
                    expAmt = expAmt.toFixed(2);
                }

                var exptextDate = $("#txtExpDate")[0].value;
                var expshortDes = $("#txtExpDescription")[0].value;
                var explongDes = $("#textExparea")[0].value;
                if ($("#txtExpDescription")[0].value.toLowerCase() === "short description" || $("#txtExpDescription")[0].value.toLowerCase() === "") {
                    expshortDes = "Description";
                }
                $scope.expshortDes = expshortDes;
                if (!(isValidDate(exptextDate))) {
                    showLssNotification('Info', $scope.Labels.BudgetInvalidDate, 'error');
                    exptextDate = "none";
                }
                else if (expAmt === "" || isNaN(expAmt) === true) {
                    expAmt = 0;
                }

                $scope.expAmt = expAmt;
                $scope.exptextDate = exptextDate;
                $scope.taskIdE = taskId;
                if (isValidDate(exptextDate)) {
                    $.ajax({
                        url: saveBudgetExptaskDetail,
                        data: {
                            envId: Env,
                            matterId: MatterId,
                            amount: expAmt,
                            empId: EmployeeId,
                            shortdescription: expshortDes,
                            date: exptextDate,
                            longdescription: explongDes,
                            parenttaskId: taskId
                        },
                        async: false,
                        success: function (result) {
                            $scope.hideLoading = false;
                            var window = $("#Expense").data("kendoWindow");

                            $("#" + $scope.taskIdE + "task")[0].innerText = $scope.expshortDes;
                            $("#" + $scope.taskIdE + "d")[0].innerText = $scope.exptextDate;
                            $("#" + $scope.taskIdE + "l")[0].innerText = parseFloat($scope.expAmt).toFixed(2);
                            $("#" + $scope.taskIdE + "t")[0].value = parseFloat($scope.expAmt).toFixed(2);
                            $scope.BudgetTransfiltered = [];
                            PushData($scope.taskIdE, parseFloat($scope.expAmt).toFixed(2), $scope.exptextDate, 'Detail', 'P');
                            ParentAmountCal($scope.taskIdE);

                            window.close();
                        },
                        error: function (result) {
                            $scope.hideLoading = false;
                            var window = $("#Expense").data("kendoWindow");
                            window.close();
                        }
                    });
                }
            }
        });

        $scope.openNotes = function () {
            return "Views/Matter/MatterInformation/Notes.htm";
        }

        $("#closeExptask").click(function () {
            var window = $("#Expense").data("kendoWindow");
            window.close();
        });

        $("#closeNotification").click(function () {
            var window = $("#BudgetNotification").data("kendoWindow");
            window.close();
        });


        //function for remove Fee task and Expense task
        treelist.table.on("click", ".notes", Notes);
        function Notes(e) {
            let lawFirmContactForBudget = localStorageService.get("LawFirmContactForBudget");
            localStorageService.add("LawFirmContactFromBudget", lawFirmContactForBudget);
            taskId = parseInt(e.target.id);
            var TypeCd;
            var ReferenceId;
            var _BudgetNotesData = [];
            Level = e.currentTarget.getAttribute("name").split("_")[0];
            NotesInd = e.currentTarget.getAttribute("name").split("_")[1];
            Description = ($("#treelist").data("kendoTreeList")).dataItem($(this).closest('tr')).Descrip;
            if (Level === 'Matter') {
                TypeCd = 'BUD';
                ReferenceId = 0;
            }
            else if (Level === 'FeeExp' && Description === "Fees") {
                TypeCd = 'FEE';
                ReferenceId = 0;
            }
            else if (Level === 'FeeExp' && Description === "Expenses") {
                TypeCd = 'EXP';
                ReferenceId = 0;
            }
            else if (Level === 'Phase') {
                TypeCd = 'PHA';
                ReferenceId = taskId;
            }
            else if (Level === 'Task') {
                TypeCd = 'TSK';
                ReferenceId = taskId;
            }
            else if (Level === 'Detail') {
                TypeCd = 'DTL';
                ReferenceId = taskId;
            }

            _BudgetNotesData[0] = ReferenceId
            _BudgetNotesData[1] = NotesInd
            _BudgetNotesData[2] = TypeCd

            localStorageService.add("BudgetNotesData", JSON.stringify(_BudgetNotesData));
            var window = $("#NotesWindow").data("kendoWindow");
            window.center().open();
            window.refresh();
        }

        $scope.refreshNotes = function () {
            var treelist = $("#treelist").data("kendoTreeList").dataSource;
            treelist.read();
            var selectedGridRow = localStorageService.get("selectedGridRow") == null ? 0 : localStorageService.get("selectedGridRow");
            setTimeout(function () {
                if (selectedGridRow != 0) {
                    $('#' + selectedGridRow).focus();
                    localStorageService.remove("selectedGridRow");
                }
            }, 1000);
            return;
        }

        $scope.Export = function () {
            $http({
                method: 'GET',
                cache: false,
                url: BudgetPrint,
                params: {
                    envId: Env,
                    matterId: MatterId,
                }
            }).success(function (data) {
                localStorageService.add("BudgetPrint", data);
            }).error(function (data) {

            });

            setTimeout(function () {
                var data = localStorageService.get("BudgetPrint");
                $scope.ExcelData = [];
                var phaselength = data.phase.length;
                var tasklength = data.task.length;
                var taskdetaillength = data['task-details'].length;
                data.matter[0].Cd = '';
                $scope.ExcelData.push(data.matter[0]);
                for (var i = 0; i <= 1; i++) {
                    data.fee[i].Cd = ".          ";
                    $scope.ExcelData.push(data.fee[i]);

                    for (var j = 0; j < phaselength; j++) {

                        if (data.phase[j].RATE == null) {
                            data.phase[j].RATE = '0';
                        }

                        if (data.fee[i].Row_Id == data.phase[j].Band_Id) {
                            data.phase[j].Cd = ".               " + data.phase[j].Cd;
                            $scope.ExcelData.push(data.phase[j]);

                            for (var k = 0; k < tasklength; k++) {
                                if (data.task[k].RATE == null) {
                                    data.task[k].RATE = '0';
                                }
                                if (data.phase[j].Row_Id == data.task[k].Band_Id) {
                                    data.task[k].Cd = ".                         " + data.task[k].Cd;
                                    $scope.ExcelData.push(data.task[k]);

                                    for (var l = 0; l < taskdetaillength; l++) {
                                        if (data.task[k].Row_Id === data['task-details'][l].Band_Id) {
                                            data['task-details'][l].Cd = ".                                        " + data['task-details'][l].Cd;
                                            $scope.ExcelData.push(data['task-details'][l]);
                                        }

                                    }
                                }
                            }
                        }
                    }
                }

                data = $scope.ExcelData;
                var rows = [{
                    cells: [
                        {
                            value: "Description", bold: true,
                        },
                        {
                            value: "Date", bold: true,
                        },
                        {
                            value: "Total Amount", bold: true,
                        },
                        {
                            value: "Actual Amount Spend", bold: true,
                        },
                        { value: "Review", bold: true, }
                    ]
                }];
                for (var i = 0; i < data.length; i++) {

                    if (data[i].RATE === "0") {
                        data[i].RATE = parseInt(data[i].RATE);
                    }
                    rows.push({
                        cells: [
                            {
                                value: data[i].Cd + "  " + data[i].Descrip
                            },
                            {
                                value: data[i].Projected_Completion_Dt
                            },
                            {
                                value: data[i].Amount
                            },
                            {
                                value: data[i].RATE
                            },
                            { value: data[i].STATUS }
                        ]
                    })
                }
                var workbook = new kendo.ooxml.Workbook({
                    sheets: [
                        {
                            columns: [
                                {
                                    autoWidth: true, textAlign: "right"
                                },
                                {
                                    width: 100, textAlign: "right"
                                },
                                {
                                    width: 150, textAlign: "right"
                                },
                                {
                                    width: 150, textAlign: "right"
                                },
                                { width: 100, textAlign: "right" }
                            ],
                            rows: rows
                        }
                    ]
                });

                kendo.saveAs({ dataURI: workbook.toDataURL(), fileName: "LSS Export Tree List_" + MatterId + ".xlsx" });
            }, 2000);
        }
    }
}]);