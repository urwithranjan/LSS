lssMvcApp.controllerProvider.register("DepositionCtrl", ['$scope', 'commonLssService', '$http', '$state', '$timeout', function ($scope, commonLssService, $http, $state, $timeout) {
    updateTokens();
    commonLssService.setTitle("Deposition Summary");
    var preventAction = false;
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    $scope.ShowUploadDocument = false;
    $scope.files = [];
    $scope.IsSaveDocMgmtEnable = true;
    $scope.Labels = commonLssService.getCurrentLabels();
    var MatterID = localStorageService.get("_matterId");
    var CompanyTypeCode = localStorageService.get("userProfileData").CompanyTypeCode;

    $scope.DepositionSummaryGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Deposition Summary Grid Export', 'DepositionSummaryGrid'));
    $scope.LoadDepositionSummaryGrid = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return {
                        models: kendo.stringify(options.models)
                    };
                }
            },

            read: function (options) {
                $.ajax({
                    url: getDepositionSummaryAPI,
                    contentType: 'application/json; charset=utf-8',
                    dataType: "json",
                    data: {
                        envId: Env,
                        matterId: MatterID
                    },

                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {

                    }
                });
            },
            create: function (options) {
                preventAction = false;
                $.ajax({
                    url: InsertDepositionSummaryAPI,
                    dataType: "json",
                    data: {
                        iEnvId: Env,
                        PartyName: options.data.PartyName,
                        DepositionDate: getFormattedDate(options.data.DepositionDate),
                        matterId: MatterID,
                        sEmployeeID: EmployeeId,
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        
                        if (result == -1) {
                            showLssNotification('', "Party Name already present in system", 'Success');
                        }
                        else {
                            showLssNotification('', "Deposition Party is added successfully", 'Success');
                        }
                            var grid = $("#DepositionSummaryGrid").data("kendoGrid");
                            grid.dataSource.read();
                    },
                    error: function (result) {
                        alert(result);
                    }
                });
            },
            update: function (options) {
                    preventAction = false;
                    $.ajax({

                        url: UpdateDepositionSummaryAPI,
                        dataType: "json",
                        data: {
                            iEnvId: Env,
                            skeys: options.data.PartyId,
                            PartyName: options.data.PartyName,
                            DepositionDate: getFormattedDate(options.data.DepositionDate),
                            matterId: options.data.matterId,
                            sEmployeeID: EmployeeId,
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            if (result == -1) {
                                showLssNotification('', "Party Name already present in system", 'Success');
                            }
                            else {
                                showLssNotification('', "Deposition Party is added successfully", 'Success');
                            }
                            var grid = $("#DepositionSummaryGrid").data("kendoGrid");
                            grid.dataSource.read();
                        },
                        error: function (result) {
                            alert(result);
                        }
                    });
            },
        },
        pageSize: $scope.DepositionSummaryGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "PartyId",
                fields: {
                    PartyId:
                    {
                        editable: false,
                        nullable: false
                    },
                    PartyName:
                    {
                        validation: {
                            required: { message: "Party Name is Required" },
                        },
                        type: "string",
                        editable: true,
                        nullable: false,
                    },
                    DepositionDate:
                    {
                        type: "date",
                        format: "{0:MM/dd/yyyy}",
                        validation: { required: true },
                        editable: true,
                        nullable: false,
                    },
                    DocmanName:
                        { editable: false, },
                    UploadedDoc:
                    {
                        editable:false,
                    },
                    
                }
            }
        },
        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
            DepositionSummaryGridProgressStartLoading();
        },
        requestEnd: DepositionSummaryGridProgressStopLoading,
        
    });


    function DepositionSummaryGridProgressStopLoading() {
        $timeout(function () {
            var gridElement = $("#DepositionSummaryGrid");
            kendo.ui.progress(gridElement, false);
        }, 500);
    };

    function DepositionSummaryGridProgressStartLoading() {
        var gridElement = $("#DepositionSummaryGrid");
        kendo.ui.progress(gridElement, true);
    };

    // Set Grid Column properties
    $scope.DepositionSummaryGridOptions.columns = [
        { field: "PartyId", title: $scope.Labels.lblPartyId, hidden: true, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" } },
        { field: "PartyName", title: $scope.Labels.lblPartyName, minScreenWidth: mobileWidth },
        { field: "DepositionDate", format: "{0:MM/dd/yyyy}", title: $scope.Labels.lblDepositionDate },
        { field: "DocmanName", title: $scope.Labels.lblDocmanName, minScreenWidth: mobileWidth, template: '<a href="##" ng-click="showDepositionDocsList(#=PartyId#)">View Document</a>' },
        { field: "UploadedDoc", title: $scope.Labels.lblUploadedDoc, template: $("#Detailstemplate").html(), menu: false },
        { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteItem }], },

    ];

    function datalength(kendoEvent) {
        gridlength = kendoEvent.sender.dataSource._data.length;
        griddata = kendoEvent.sender.dataSource._data;
        commonLssService.CheckGrid('Deposition Summary', 'DepositionSummaryGrid');
    }
    function getFormattedDate(date) {
        if (date) {
            var year = date.getFullYear();
            var month = (1 + date.getMonth()).toString();
            month = month.length > 1 ? month : '0' + month;
            var day = date.getDate().toString();
            day = day.length > 1 ? day : '0' + day;
            return month + '/' + day + '/' + year;
        } else {
            return '';
        }
    }
    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
            bootbox.dialog({
                message: "Are you sure you want to delete this Party",
                title: "Alert",
                buttons: {
                    Yes: {
                        label: "Yes",
                        callback: function () {
                            $.ajax({
                                url: deleteDepositionAPI,
                                dataType: "json",
                                data: {
                                    iEnvId: Env,
                                    sKeys: dataItem.PartyId
                                },
                                async: false,
                                cache: false,
                                success: function (result) {
                                    if (result == -1) {
                                        showLssNotification('', "Please delete the Associate documents and delete the party", 'Success');
                                    }
                                    else {
                                        showLssNotification('', "Deposition Party deleted successfully ", 'Success');
                                    }
                                    var grid = $("#DepositionSummaryGrid").data("kendoGrid");
                                    grid.dataSource.read();
                                },
                                error: function (result) {

                                }
                            });
                        }
                    },
                    NO: {
                        label: "No"
                    }
                }

            });

    }

    //////////// Deposition document tab ////////////
    var formData = new FormData();
    $scope.files;
    $scope.AddDocument = function (PartyId) {
        $scope.PartyId = PartyId;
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
        
        $scope.getDepositionDocCategoryId();
    }    
    $scope.getDepositionDocCategoryId = function () {

        $.ajax({
            url: getDepositionDocCategoryId,
            data: {
                envId: Env,
                matterId: MatterID,
            },
            dataType: "json",
            async: false,
            success: function (result) {
                $scope.DepositionDocCategoryId = result;
            }
        });

    }

    function onRemove(e) {

        var i = 0;
        for (i = 0; i < e.files.length; i++) {
            $scope.files.splice($scope.files.indexOf(e.files[i]), 1)
        }
    }

    function onUpload(e) {
        
        var xhr = e.XMLHttpRequest;
        if (xhr) {
            xhr.addEventListener("readystatechange", function (e) {
                if (xhr.readyState == 1 /* OPENED */) {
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
             CheckFileExtension(e);
            $scope.onSelectTrigger = true;
        }
            setTimeout(function () {
                if ($(".k-file").length > 1) {
                    $(".k-file")[1].remove();
                }
            }, 500);
        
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
            }
        }

        if (message == "") {
            setFilesPro(e);
        }

        if (e.files.length >= 1)
            $scope.IsSaveDocMgmtEnable = false;
        else
            $scope.IsSaveDocMgmtEnable = true;

        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

        if (message != "") {
            //setTimeout(function () {
            bootbox.alert({
                message: message, title: "Warning", className: "Upload"
            });
            //}, 500);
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

    function setFilesPro(e) {

        //$scope.files = null;
        for (var i = 0; i < e.files.length; i++) {
            $scope.files.push(e.files[i])
            if (($scope.files[i].size / 1024) / 1024 > 1) {
                $scope.files[i].size = (($scope.files[i].size / 1024) / 1024).toFixed(2) + " MB";
            }
            else if ($scope.files[i].size > 1000) {
                $scope.files[i].size = ($scope.files[i].size * 0.001).toFixed(2) + " KB"
            }
            else
                $scope.files[i].size = $scope.files[i].size + " bytes"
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

    $scope.DDocSave = function () {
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

                if (fileContentType === "" && $scope.files[0].extension === ".msg")
                { fileContentType = "application/x-msg"; }


                $http.post(upLoadDocDocument, formData,
                    {
                        withCredentials: false,
                        headers: {
                            'Content-Type': undefined
                        },
                        transformRequest: angular.identity,
                        params: {
                            envId: Env, docmanId: parseInt($scope.DepositionDocCategoryId), docName: DocmanName, fileName: _fileName,
                            authorName: '', fileDesc: '', fileKeywords: '', userId: _userId, contentType: fileContentType, contentLength: fileContentLength,
                            docTypeID: 1, fileExt: fileExtension, PartyId: $scope.PartyId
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
                            $scope.DepositionSummaryGridOptions.dataSource.read();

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

    $scope.DepositionSummaryGridOptions.dataSource = $scope.LoadDepositionSummaryGrid;
    $scope.DepositionSummaryGridOptions.autoBind = true;
    $scope.DepositionSummaryGridOptions.editable = { mode: 'inline', confirmation: false };
    $scope.DepositionSummaryGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
    }];
    $scope.showDepositionDocsList = function (PartyId) {
        setTimeout(function () {
            var params = {
                "partyId": PartyId
            };
            var wHeight = 530;
            commonLssService.setPopupParameters(params);
            var _url = returnAppUrl(true) + "/Views/Matter/MatterInformation/DepositionDocument.html?POPUP=true";
            commonLssService.showInModalWindow($("#dialogAddDocs"), $scope.dialogAddDocs, $scope.Labels.lblAdditionalDocTitle, _url, $(window).width() - 350 + "px", $(window).height() - 400 + "px", null, $scope.onAddDocsPopupClose);
        });
    }

    $scope.onAddDocsPopupClose = function () {
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }
    $scope.DepositionSummaryGridOptions.edit = function (e) {

            preventAction = true;
        e.container.find("button[name='btndetails']").attr('style', 'display:none');
    }
    $scope.DepositionSummaryGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.DepositionSummaryGridOptions.cancel = function () {
        preventAction = false;
    };
    $scope.DepositionSummaryGridOptions.dataBound = datalength;


}]);