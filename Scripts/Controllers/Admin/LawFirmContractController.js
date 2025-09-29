
lssMvcApp.controllerProvider.register("LawFirmContractCtrl", ['$scope', '$controller', '$http', '$compile', 'commonLssService', function ($scope, $controller, $http, $compile, commonLssService) {
    updateTokens();
    commonLssService.setTitle("Lawfirm Contract");

    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmGuidelineDoc) != 'undefined')
            confirmLeavePage(event, $scope.frmGuidelineDoc.$dirty, commonLssService.getTarget())
    });
    $scope.files = "Files";
    var profileData = localStorageService.get("userProfileData");
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.RequiredFields = GetScreenRequiredFieldsLabels("LawFirmContract");

    $scope.fromDateChange = function (formDt, toDt) {
        var from = $('#' + formDt).data('kendoDatePicker');
        var to = $('#' + toDt).data('kendoDatePicker');
        var fromDate = from.value();
        var toDate = to.value();
        debugger
        if (fromDate) {
            fromDate = new Date(fromDate);
            fromDate.setDate(fromDate.getDate());
            to.min(fromDate);
        } else if (toDate) {
            from.max(new Date(toDate));
        } else {
            toDate = new Date();
            from.max(toDate);
            to.min(toDate);
        }
        //if (to.value() == null || to.value() == '') {
            //debugger
            //var fromSelDate = new Date(fromDate);
            //fromSelDate.setDate(fromSelDate.getDate() + 364);
            //var toDate1yr = kendo.toString(fromSelDate, "MM/dd/yyyy");
            //$("#ExpirationDate").data("kendoDatePicker").value(toDate1yr);
        //}
    };

    $scope.toDateChange = function (formDt, toDt) {
        var from = $('#' + formDt).data('kendoDatePicker');
        var to = $('#' + toDt).data('kendoDatePicker');
        var fromDate = from.value();
        var toDate = to.value();

        if (toDate) {
            toDate = new Date(toDate);
            toDate.setDate(toDate.getDate());
            from.max(toDate);
        } else if (fromDate) {
            to.min(new Date(fromDate));
        } else {
            toDate = new Date();
            from.max(toDate);
            to.min(toDate);
        }
    };


    $scope.ActivationDateOptions = {
        change: function () {
            $scope.fromDateChange('ActivationDate', 'ExpirationDate');
        }
    };

    $scope.ExpirationDateOptions = {
        change: function () {
            $scope.toDateChange('ActivationDate', 'ExpirationDate');
        }
    };

    $scope.UploadedFileName = "";
    $scope.getGuidelineDocument = function () {
        $.ajax({
            url: getGuidelineDocumentAPI,
            data: {
                iEnvId: profileData.EnvId
            },
            dataType: "json",
            cache: false,
            success: function (result) {
                $scope.UploadedFileName = result[0].FileName;
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            }
        });
    }
    $scope.getGuidelineDocument();
    $scope.openGuidelineDocument = function () {
        $http({
            method: 'GET',
            cache: false,
            url: "" + openGuidelineDocumentAPI + "?iEnvId=" + profileData.EnvId,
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


    var lfGuidelineDocValidator = $("#lfGuidelineDoc").kendoValidator({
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
                var fileVal = $("#filesGuidelineDoc").val();
                if (file.is("[name=filesGuidelineDoc]")) {
                    if ($scope.files == null) {
                        isValid = false;
                        $('#filesGuidelineDoc').attr('validationMessage', $scope.Labels.FileReq);
                    }
                }
                return isValid;
            },
            ActivationDateRule: function (input) {
                var isValid = true;
                var ActivationDateVal = $("#ActivationDate").val();
                if (input.is("[name=ActivationDate]")) {
                    if (typeof ActivationDateVal == null || ActivationDateVal == "")
                        isValid = false;
                }
                return isValid;
            }
            //AuthorByRule: function (input) {
            //    var isValid = true;
            //    var authorByVal = $("#AuthorBy").val();
            //    if (input.is("[name=AuthorBy]")) {
            //        if (typeof authorByVal == null || authorByVal == "")
            //            isValid = false;
            //    }
            //    return isValid;
            //},
            //KeywordsRule: function (input) {
            //    var isValid = true;
            //    var keywordsVal = $("#Keywords").val();
            //    if (input.is("[name=Keywords]")) {
            //        if (typeof keywordsVal == null || keywordsVal == "")
            //            isValid = false;
            //    }
            //    return isValid;
            //}
        },
        messages: {
            DocumentNameRule: $scope.Labels.DocumentNameReq,
            DescriptionRule: $scope.Labels.DescriptionReq,
            fileRule: $scope.Labels.FileReq,
            ActivationDateRule: $scope.Labels.ActivationDateReq
            //AuthorByRule: $scope.Labels.AuthorByReq,
            //KeywordsRule: $scope.Labels.KeywordsReq
        }
    }).data("kendoValidator");

    var formData = new FormData();
    $scope.files;
    var window;
    $("#filesGuidelineDoc").kendoUpload({
        async: {
            removeUrl: "remove",
            autoUpload: false,
            withCredentials: false
        },
        template: "<div class='file-wrapper'>" +
            $scope.Labels.lblGuidelineFName + ": #=name#" +
            "<br>" + $scope.Labels.lblGuidelineFSize + ": #=size# " +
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
        debugger
        //if (FileFilter.indexOf(e.files[0].extension.toLowerCase()) == -1) {
        if ($scope.FileIcon !== "pdf-file") {
            message = message + "\u2022" + " " + e.files[0].name + " " + '- Invalid File Extension, Only PDF extension are allowed.<br />'
            setTimeout(function () {
                showLssNotification('', message, 'warning');
            }, 500);

            e.preventDefault();
            isValid = false;

        }
        else if (($scope.filesizeinbytes > FileMaxSize) == 1) {
            message = message + "\u2022" + " " + e.files[0].name + " file size exceeds the maximum limit. Maximum file size upload is " + FileMaxSize / (1024 * 1024) + ' MB.<br />'
            setTimeout(function () {
                showLssNotification("", message, 'warning');
            }, 500);

            e.preventDefault();
            isValid = false;
        }

        return isValid;
    }

    function addExtensionClass(extension) {
        debugger
        switch (extension.toLowerCase()) {
            //case '.jpg':
            //case '.img':
            //case '.png':
            //case '.gif':
            //    return "img-file";
            //case '.doc':
            //case '.docx':
            //    return "doc-file";
            //case '.ppt':
            //case '.pptx':
            //    return "ppt-file";
            //case '.xls':
            //case '.xlsx':
            //    return "xls-file";
            case '.pdf':
                return "pdf-file";
            //case '.zip':
            //case '.rar':
            //    return "zip-file";
            //default:
            //    return "default-file";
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
    $scope.GuidelineDocSave = function () {
        if ($scope.files == "Files") {
            $scope.files = null;
        }
        if (!lfGuidelineDocValidator.validate()) {
            isValid = false;
            return false;
        }
        var txtDocumentName = $("#DocumentName").val();
        var txtKeywords = $("#Keywords").val();
        var txtAuthorBy = $("#AuthorBy").val();
        var dtActivationDate = $("#ActivationDate").data("kendoDatePicker");
        var dtActDateValue = dtActivationDate.value();
        var dtActivationDate = kendo.toString(dtActDateValue, "MM/dd/yyyy");

        var dtExpirationDate = $("#ExpirationDate").data("kendoDatePicker");
        var dtExpirDateValue = dtExpirationDate.value();
        if (dtExpirDateValue == '' || dtExpirDateValue == null)
            dtExpirDateValue = "12/31/2049";
        var dtExpirationDate = kendo.toString(dtExpirDateValue, "MM/dd/yyyy");

        var fileDescription = $("#Description").val();
        var fileName = "";
        var fileBytes = 0;
        var foldNumber = 0;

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

            var txtDocumentName = "";
            var txtKeywords = "";
            var txtAuthorBy = "";
            var dtActivationDate = "";
            var dtExpirDateValue = "";
            var fileDescription = "";
        }

        $http.post(insertGuidelineDocumentAPI, formData,
            {
                withCredentials: false,
                headers: { 'Content-Type': undefined },
                transformRequest: angular.identity,
                params: {
                    iEnvId: profileData.EnvId, sDocName: txtDocumentName, sFileName: fileName, sActivation_Dt: dtActivationDate,
                    sExpiration_Dt: dtExpirationDate, sAuthorName: txtAuthorBy, sFileDesc: fileDescription, sFileKeywords: txtKeywords,
                    sContent_Type: fileContentType, iContent_Length: fileContentLength, sFile_Ext: fileExtension, iEmpid: profileData.EmployeeId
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
                                $scope.getGuidelineDocument();
                            }
                        }
                    }
                })
            })
            .error(function (result) {
                showLssNotification('', result.responseText, 'Error');
            });
        $(".k-widget.k-upload").find("ul").remove();
        $scope.files = "Files";
    }

    $scope.GuidelineDocCancel = function (e) {
        localStorageService.add("cDirty", 'false');
        if (localStorageService.get("cDirty") == 'true') {
            e.preventDefault();
            e.stopPropagation();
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
        $("#ActivationDate").data("kendoDatePicker").value(null);
        $("#ExpirationDate").data("kendoDatePicker").value(null);
        $(".k-widget.k-upload").find("ul").remove();
        $scope.files = "Files";
        $scope.showInvDocument = true;
        $scope.showAddDocument = false;
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

    }

}]);