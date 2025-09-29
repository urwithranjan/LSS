
lssMvcApp.controllerProvider.register("InvoiceDocumentsCtrl", ['$scope', '$controller', '$http', '$compile', 'commonLssService', function ($scope, $controller, $http, $compile, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Invoice Documents");

    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmInvoiceDocuments) != 'undefined')
            confirmLeavePage(event, $scope.frmInvoiceDocuments.$dirty, commonLssService.getTarget())
    });
    $scope.files = "Files";
    var profileData = localStorageService.get("userProfileData");
    var iInvoiceIds = localStorageService.get("selectedinvoices");
    var InvDocHome = localStorageService.get("InvoiceDocuments");
    var LineItemSeq = localStorageService.get("lineItemLiSeq");
    var liseq = 0;
    if (LineItemSeq != undefined || LineItemSeq != null)
        liseq = parseInt(LineItemSeq);

    var _selectedInvoiceIds = localStorageService.get("selectedinvoices").split(",");
    //$scope.Labels = GetScreenLocalizationLabels("InvoiceDocuments");
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.showInvDocument = true;
    $scope.showAddDocument = false;
    $scope.objDisabled = true;
    $scope.ShowAddReceiptSubHeader = true;
    $scope.ParentId = [];
    $scope.RequiredFields = GetScreenRequiredFieldsLabels("InvoiceDocuments");
    $scope.InvoiceId;

    $scope.ParentCompanyName = '';
    $.ajax({
        url: getParentCompanyOptions,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
        },
        dataType: "json",
        async: false,
        success: function (result) {
            $scope.ParentCompanyName = result[0].PARENT_COMPANY_NAME;
        },
        error: function (result) {
        }
    });

    if ($scope.ParentCompanyName.toUpperCase() === "PROGRESSIVE")
        $scope.objDisabled = false;

    $scope.InvoiceDocsGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Panel Invoice Documents Grid Export', 'InvoiceDocsGrid'));

    $scope.InvoiceDocsGridOptions.dataSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getInvoiceExpenseReceiptsAPI,
                    data: {
                        iEnvId: profileData.EnvId,
                        iInvoiceId: iInvoiceIds,
                        iliseq: liseq

                    },
                    dataType: "json",
                    cache: false,
                    success: function (result) {
                        $scope.ParentId = result;
                        var InvExpenses = [];
                        for (var i = 0; i < result.length; i++) {
                            if (result[i].DocmanName != "") {
                                InvExpenses.push(result[i]);
                            }
                        }
                        options.success(InvExpenses);

                    }
                });
            }
        },
        pageSize: $scope.InvoiceDocsGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "InvoiceId",
                fields: {
                    InvoiceId: { type: "number" },
                    DocmanName: { type: "string" },
                    VersionNum: { type: "string" },
                    FileName: { type: "string" },
                    FileSize: { type: "string" },
                    AuthoredBy: { type: "string" },
                    AuthoredDt: { type: "date" },
                    DocmanId: { type: "number" },
                    AssignedLineItems: { type: "string" },
                    UploadedName: { type: "string" },
                    UploadedDTM: { type: "date" },
                    ParentId: { type: "number" }
                }
            }
        }
    });

    //Removed based of LSS-3504
    //Corrected 3504 as part of 3544 bug fix
    if (InvDocHome != 'InvHome') {
        $scope.ShowAddReceiptSubHeader = false;
        $scope.InvoiceDocsGridOptions.toolbar = [{ template: kendo.template($("#addReceiptTemplate").html()) }];
    }

    if ($scope.ParentCompanyName.toUpperCase() !== "PROGRESSIVE") {
        if ($(".vwpanel-header") !== undefined && $(".vwpanel-header") !== null) {
            if ($(".vwpanel-header").find(".InvoiceDocTitle") !== undefined && $(".vwpanel-header").find(".InvoiceDocTitle") !== null
                        && $(".vwpanel-header").find(".InvoiceDocTitle").length === 0) {
                $(".vwpanel-header").append("<div class='InvoiceDocTitle'><span>" + $scope.Labels.HeaderTitle + "</span></div>");
            }
        }

        $(".vwpanel-close").click(function () {
            if ($(".vwpanel-header") !== undefined && $(".vwpanel-header") !== null) {
                if ($(".vwpanel-header").find(".InvoiceDocTitle") !== undefined && $(".vwpanel-header").find(".InvoiceDocTitle") !== null) {
                    $(".vwpanel-header").find(".InvoiceDocTitle").remove();
                }
            }

            $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
        });
    }

    $scope.InvoiceDocsGridOptions.columns = [
        { field: "InvoiceId", title: $scope.Labels.InvoiceId },
        { field: "DocmanName", title: $scope.Labels.DocmentName, width: 200, template: '<a href="##" ng-click="openInvoiceDoc(#=DocmanId#,#=VersionNum#)">#=DocmanName#</a>' },
        { field: "VersionNum", title: $scope.Labels.VersionNumber, minScreenWidth: mobileWidth },
        { field: "FileName", title: $scope.Labels.FileName, width: 250 },
        { field: "FileSize", title: $scope.Labels.FileSize, minScreenWidth: mobileWidth },
        { field: "AssignedLineItems", title: 'Assigned Expense Items', minScreenWidth: mobileWidth },
        { field: "UploadedName", title: $scope.Labels.UploadedName, minScreenWidth: mobileWidth },
        { field: "UploadedDTM", title: $scope.Labels.UploadedDate, template: "#= (UploadedDTM === null?' ':kendo.toString(kendo.parseDate(UploadedDTM), 'MM/dd/yyyy'))#", minScreenWidth: mobileWidth },
        { field: "AuthoredBy", title: $scope.Labels.AuthoredBy },
        { field: "AuthoredDt", title: $scope.Labels.AuthoredDate, template: "#= (AuthoredDt === null?' ':kendo.toString(kendo.parseDate(AuthoredDt), 'MM/dd/yyyy'))#", minScreenWidth: mobileWidth }

    ];

    $scope.openInvoiceDoc = function (DocmanId, VerNo) {
        $http({
            method: 'GET',
            cache: false,
            url: "" + openInvoiceDocumentAPI + "?iEnvId=" + profileData.EnvId + "&iDocManId=" + DocmanId + "&iVersionNum=" + VerNo + "&DocManFileDetailsId=0",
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
            var filename = info[0].split("^^").join(" ").replace(/&/gi, '(').replace(/!/gi, ')').replace(/%/gi, ',').replace('**', ';') || 'download.bin';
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

    $scope.CloseDocWindow = function () {
        $scope.InvoiceDocsGridOptions.dataSource.read();
        $scope.InvoiceDocsGridOptions.dataSource.page(1);
    }

    var AddDocumentsValidator = $("#AddDocuments").kendoValidator({
        rules: {
            DocumentNameRule: function (input) {
                var isValid = true;
                var documentNameVal = $("#DocumentName").val();
                if (input.is("[name=DocumentName]")) {
                    if (typeof documentNameVal == null || documentNameVal == "")
                        isValid = false;
                }
                return isValid;
            },
            DescriptionRule: function (input) {
                var isValid = true;
                var descriptionVal = $("#Description").val();
                if (input.is("[name=Description]")) {
                    if (typeof descriptionVal == null || descriptionVal == "")
                        isValid = false;
                }
                return isValid;
            },
            fileRule: function (file) {
                var isValid = true;
                var fileVal = $("#filesExRec").val();
                if (file.is("[name=filesExRec]")) {
                    if ($scope.files == null) {
                        isValid = false;
                        $('#filesExRec').attr('validationMessage', $scope.Labels.TitleFile);
                    }
                }
                return isValid;
            },
            AuthoredDateRule: function (input) {
                var isValid = true;
                var authoredDateVal = $("#AuthoredDate").val();
                if (input.is("[name=AuthoredDate]")) {
                    if (typeof authoredDateVal == null || authoredDateVal == "")
                        isValid = false;
                }
                return isValid;
            },
            AuthorByRule: function (input) {
                var isValid = true;
                var authorByVal = $("#AuthorBy").val();
                if (input.is("[name=AuthorBy]")) {
                    if (typeof authorByVal == null || authorByVal == "")
                        isValid = false;
                }
                return isValid;
            },
            KeywordsRule: function (input) {
                var isValid = true;
                var keywordsVal = $("#Keywords").val();
                if (input.is("[name=Keywords]")) {
                    if (typeof keywordsVal == null || keywordsVal == "")
                        isValid = false;
                }
                return isValid;
            }
        },
        messages: {
            DocumentNameRule: $scope.Labels.DocumentNameReq,
            DescriptionRule: $scope.Labels.DescriptionReq,
            fileRule: $scope.Labels.FileReq,
            AuthoredDateRule: $scope.Labels.AuthoredDateReq,
            AuthorByRule: $scope.Labels.AuthorByReq,
            KeywordsRule: $scope.Labels.KeywordsReq
        }
    }).data("kendoValidator");


    $scope.AddReceipt = function () {
        $scope.files = null;
        if (_selectedInvoiceIds.length > 1) {
            localStorageService.add("selectedinvoice", null);
            //var _url = returnAppUrl(true) + "?popup=/Invoice/InvoicePhasesLineItems/LoadSingleInvoiceSelectionScreen/POPUP";
            //showInModalWindow($("#dlgInvSingle"), "Invoice Selection", _url, 450 + "px", 200 + "px", null, $scope.InvoiceSelectionClose);

            var _url = returnAppUrl(true) + "/views/invoice/invoicephaseslineitems/singleinvoiceselection.html?POPUP=true";
            commonLssService.showInModalWindow($("#dlgInvSingle"), $scope.dlgInvSingle, "Invoice Selection", _url, 725 + "px", $(window).height() + "px", null, $scope.InvoiceSelectionClose);

        }
        else {
            $scope.InvoiceId = _selectedInvoiceIds[0];
            $scope.showInvDocument = false;
            $scope.showAddDocument = true;
        }
        DefaultValues();
        SetFocus('AuthorBy', 1000, 1);
    }

    //$("#AuthoredDate").keypress(function (evt) {
    //    var isValid = false;
    //    var keycode = evt.charCode || evt.keyCode;
    //    if (keycode == 9) { //allow Tab through
    //        isValid = true;
    //    }
    //    return isValid;
    //});

    function DefaultValues() {
        var UserName = profileData.FirstName + " " + profileData.LastName;
        var defValForExpRec = $scope.Labels.lblInvLineItmExpRec
        $("#Description").val(defValForExpRec);
        $("#DocumentName").val(defValForExpRec);
        $("#AuthorBy").val(UserName);
        $("#Keywords").val(defValForExpRec);
        $("#AuthoredDate").data("kendoDatePicker").value(new Date());
        $(".k-file").empty();
        $(".k-file").hide();
    }

    $scope.InvoiceSelectionClose = function () {
        if (localStorageService.get("selInvOKClicked") == "true") {
            $scope.InvoiceId = localStorageService.get("selectedinvoice");
            $scope.showInvDocument = false;
            $scope.showAddDocument = true;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

            //if ($("#dlgInvSingle") !== undefined && $("#dlgInvSingle").data("kendoWindow")) {
            //    var dialog = $("#dlgInvSingle").data("kendoWindow");
            //    dialog.destroy();
            //    $("<div id='dlgInvSingle'></div>").insertAfter("#dialogTemp");
            //}
        }

    }

    var formData = new FormData();
    $scope.files;
    var window;
    $("#filesExRec").kendoUpload({
        async: {
            removeUrl: "remove",
            autoUpload: false,
            withCredentials: false
        },
        template: "<div class='file-wrapper'>" +
                   $scope.Labels.lblInvLineItmExpRecFName + ": #=name#" +
                   "<br>" + $scope.Labels.lblInvLineItmExpRecFSize + ": #=size# " +
                   "<button type='button' class='k-upload-action' style='position: absolute; top: 0; right: 0;'></button>" +
                   "</div>",
        multiple: false,
        localization: {
            dropFilesHere: "DropFileHere",
            select: $scope.Labels.lblInvExpRecUpTtl
        },
        remove: onRemove,
        upload: onUpload,
        select: onSelect,
        progress: onProgress,
        success: onSuccess,
        cancel: onCancel,
        error: onError,
        complete: onComplete,
    });


    $scope.files = null;
    function onRemove(e) {
        //$scope.files = "Files";
        $.each($scope.files, function (index, item) {
            if ($scope.files != null && item.name == e.files[0].name)
                $scope.files.splice(index, 1);
        });
        if ($scope.files != null && $scope.files.length == 0)
            $scope.files = null;
    }

    function onError(e) {
    }

    function onSelect(e) {
        //setFiles(e);
        $scope.filesizeinbytes = e.files[0].size;
        return CheckFileExtension(e);
    }

    function onComplete(e) {
        e.sender.element.closest('.k-upload').find('.k-upload-status.k-upload-status-total').hide();
    }
    function onProgress(e) {

    }
    function onCancel(e) {

    }
    function onSuccess(e) {
        e.size = 2000;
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
        var isValid = true;
        var files = e.files;
        if (files !== null) {
            var extension = files[0].extension;
        }
        isFileSelected = true;
        setFilesPro(e);
        $scope.FileIcon = addExtensionClass(extension);
        var message = "";
        if (FileFilter.indexOf(e.files[0].extension.toLowerCase()) == -1) {
            message = message + "\u2022" + " " + e.files[0].name + " " + '- Invalid File Extension<br />'
            setTimeout(function () {
                //bootbox.alert({
                //    message: message, title: "Warning", className: "Upload"
                //});
                showLssNotification('', message, 'warning');
            }, 500);

            e.preventDefault();
            isValid = false;

        }
        else if (($scope.filesizeinbytes > FileMaxSize) == 1) {
            message = message + "\u2022" + " " +e.files[0].name + " file size exceeds the maximum limit. Maximum file size upload is " +FileMaxSize/(1024*1024) + ' MB.<br />'
            setTimeout(function () {
                //bootbox.alert({
                //    message: message, title: "Warning", className: "Upload"
                    //});
                showLssNotification("", message, 'warning');
                }, 500);

            e.preventDefault();
                isValid = false;
            }

        return isValid;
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

    //File Upload
    $scope.setFiles = function (element) {
        $scope.$apply(function (scope) {
            $scope.files1 = []
            for (var i = 0; i < element.files.length; i++) {
                $scope.files1.push(element.files[i])
            }
            formData.delete("file");
            formData.append("file", $scope.files1[0]);
        });
    };
    $scope.InvDocSave = function () {
        if ($scope.files == "Files") {
            $scope.files = null;
        }
        if (!AddDocumentsValidator.validate()) {
            isValid = false;
            return false;
        }
        var title = $("#DocumentName").val();
        var keywords = $("#Keywords").val();
        var authorBy = $("#AuthorBy").val();
        var datepicker = $("#AuthoredDate").data("kendoDatePicker");
        var value = datepicker.value();
        var dtAuthoredDate = kendo.toString(value, "MM/dd/yyyy");
        var fileDescription = $("#Description").val();
        var fileName = "";
        var fileBytes = 0;
        var foldNumber = 0;

        $.grep($scope.ParentId, function (obj) {
            if (parseInt($scope.InvoiceId) === parseInt(obj.InvoiceId)) {
                foldNumber = parseInt(obj.ParentId);
            }
        });

        if (foldNumber === "") foldNumber = 0;

        var fileContentType = "";
        var fileContentLength = 0;
        var fileExtension = "";
        if ($scope.files != null) {
            fileName = $scope.files[0].name;
            fileName = fileName.replace(/[^\w\s\.\-\+\,\'\(\)\$]/gi, '');
            fileBytes = $scope.files[0].size;
            fileContentType = $scope.files[0].rawFile.type;
            fileContentLength = $scope.filesizeinbytes;
            var len = $scope.files[0].extension.length;
            fileExtension = ($scope.files[0].extension.toLowerCase()).substring(1, len);
        }
        else {

            var title = "";
            var keywords = "";
            var authorBy = "";
            var datepicker = "";
            var dtAuthoredDate = "";
            var fileDescription = "";
        }

        $scope.TPEBasicInfo = null;
        $http.post(insertExpenseReceiptAPI, formData,
        {
            withCredentials: false,
            headers: { 'Content-Type': undefined },
            transformRequest: angular.identity,
            params: {
                iEnvId: profileData.EnvId, iInvoiceId: $scope.InvoiceId, iFoldNum: foldNumber, sDocName: title,
                sFileName: fileName, sAuthorName: authorBy, sFileDesc: fileDescription, sFileKeywords: keywords,
                iUserId: profileData.EmployeeId, sContent_Type: fileContentType,
                iContent_Length: fileContentLength, iDoc_Type_ID: 1, sAUTHORED_DT: dtAuthoredDate,
                sFile_Ext: fileExtension, iEmpid: profileData.EmployeeId, iLiseq: liseq
            }
        })
        .success(function (result) {

            localStorageService.add("cDirty", 'false');
            bootbox.dialog({
                closeButton: false,
                message: $scope.Labels.SaveMessage,
                title: $scope.Labels.LegalSolutionsSuite,
                buttons: {
                    Yes: {
                        label: "OK",
                        callback: function () {
                            $scope.showInvDocument = true;
                            $scope.showAddDocument = false;
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }

                            $scope.InvoiceDocsGridOptions.dataSource.read();
                            $scope.InvoiceDocsGridOptions.dataSource.page(1);
                        }
                    }
                }
            })
        })
        .error(function (result) {
            showLssNotification('', result.responseText, 'Error');
            //showLssMessage($scope.Labels.LegalSolutionsSuite, result.responseText);
        });
        $(".k-widget.k-upload").find("ul").remove();
        $scope.files = "Files";
    }

    $scope.InvDocCancel = function (e) {
        localStorageService.add("cDirty", 'false');
        if (localStorageService.get("cDirty") == 'true') {
            event.preventDefault();
            event.stopPropagation();
            bootbox.dialog({
                message: "Are you sure you want to leave?",
                title: "Legal Solutions Suite",
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            localStorageService.add("cDirty", 'false');
                            $scope.InvDocCancel(e);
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
            $scope.CancelInvDocScreen();
        }
    }

    $scope.CancelInvDocScreen = function () {
        $("#Description").val(null);
        $("#DocumentName").val(null);
        $("#AuthorBy").val(null);
        $("#Keywords").val(null);
        $("#AuthoredDate").data("kendoDatePicker").value(null);
        $(".k-widget.k-upload").find("ul").remove();
        $scope.files = "Files";
        $scope.showInvDocument = true;
        $scope.showAddDocument = false;
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

    }

}]);