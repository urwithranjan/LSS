lssMvcApp.controller("AddDocumentCtrl", ['$scope', '$controller', '$timeout', '$http', '$compile', 'commonLssService', function ($scope, $controller, $timeout, $http, $compile, commonLssService) {
    updateTokens();
    $scope.Labels = GetScreenLocalizationLabels("InvoiceDocuments");
    $scope.RequiredFields = GetScreenRequiredFieldsLabels("InvoiceDocuments");
    var profileData = localStorageService.get("userProfileData");
    $scope.InvoiceId = localStorageService.get("selectedinvoices");
    var formData = new FormData();
    $scope.files;
    var window;
    $scope.AddDocumentOpen = function (wnd) {
        window = wnd;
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
            multiple: false,
            localization: {
                dropFilesHere: "DropFileHere",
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


        function onRemove(e) {
            $("#Description").val(null);
            $("#DocumentName").val(null);
            $("#AuthorBy").val(null);
            $("#Keywords").val(null);
            $("#AuthoredDate").data("kendoDatePicker").value(null);
        }

        function onError(e) {
        }

        function onSelect(e) {
            setFiles(e);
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
                else {
                    $scope.files[i].size = $scope.files[i].size + " bytes"

                }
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
        function setFiles(element) {
            $scope.$apply(function (scope) {
                $scope.files1 = []
                for (var i = 0; i < element.files.length; i++) {
                    $scope.files1.push(element.files[i])
                }
                formData.append("file", $scope.files1[0]);
            });
        };
        $timeout($scope.PageContentLoaded);
    }

    $scope.PageContentLoaded = function () {
        $scope.btnSave = $('#btnSave').data("kendoButton");
        $scope.btnSave.unbind('click');
        $scope.btnSave.bind('click', $scope.InvDocSave);
        $scope.btnCancel = $('#btnCancel').data("kendoButton");
        $scope.btnCancel.unbind('click');
        $scope.btnCancel.bind('click', $scope.InvDocCancel);
    }

    $scope.InvDocSave = function () {
        var foldNumber = 0;
        var testing = $scope.files;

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
        var fileContentType = "";
        var fileContentLength = 0;
        var fileExtension = "";
        if ($scope.files != null) {
            fileName = $scope.files[0].name;
            fileBytes = $scope.files[0].size;
            fileContentType = $scope.files[0].rawFile.type;
            fileContentLength = $scope.filesizeinbytes;
            var len = $scope.files[0].extension.length;
            fileExtension = ($scope.files[0].extension).substring(1, len);
        }
        else {

            var title = "";
            var keywords = "";
            var authorBy = "";
            var datepicker = "";
            var dtAuthoredDate = "";
            var fileDescription = "";
        }

        alert('Add document save');

        //$http.post(updateTPExpenseAPI, formData,
        //              {
        //                  withCredentials: false,
        //                  headers: { 'Content-Type': undefined },
        //                  transformRequest: angular.identity,
        //                  params: {
        //                      iEnvId: localStorageService.get("userProfileData").EnvId, iMatterId: $scope.MatterId, iFoldNum: foldNumber, sDocName: title,
        //                      sFileName: fileName, sAuthorName: authorBy, sFileDesc: fileDescription, sFileKeywords: keywords,
        //                      iUserId: localStorageService.get("userProfileData").EmployeeId, sContent_Type: fileContentType,
        //                      iContent_Length: fileContentLength, iDoc_Type_ID: 1, sAUTHORED_DT: dtAuthoredDate,
        //                      sFile_Ext: fileExtension, iEmpid: localStorageService.get("userProfileData").EmployeeId,
        //                      sUserGrpCode: 'UU', sLineItemsString: lineItemsString, basicInfo: angular.toJson($scope.TPEBasicInfo)
        //                  }

        $scope.TPEBasicInfo = null;
        $http.post(updateTPExpenseAPI, formData,
        {
            withCredentials: false,
            headers: { 'Content-Type': undefined },
            transformRequest: angular.identity,
            params: {
                //iEnvId: profileData.EnvId, iInvoiceId: $scope.InvoiceId, iFoldNum: foldNumber, sDocName: title,
                //sFileName: fileName, sAuthorName: authorBy, sFileDesc: fileDescription, sFileKeywords: keywords,
                //iUserId: profileData.EmployeeId, sContent_Type: fileContentType,
                //iContent_Length: fileContentLength, iDoc_Type_ID: 1, sAUTHORED_DT: dtAuthoredDate,
                //sFile_Ext: fileExtension, iEmpid: profileData.EmployeeId
                iEnvId: localStorageService.get("userProfileData").EnvId, iMatterId: $scope.InvoiceId, iFoldNum: foldNumber, sDocName: title,
                sFileName: fileName, sAuthorName: authorBy, sFileDesc: fileDescription, sFileKeywords: keywords,
                iUserId: localStorageService.get("userProfileData").EmployeeId, sContent_Type: fileContentType,
                iContent_Length: fileContentLength, iDoc_Type_ID: 1, sAUTHORED_DT: dtAuthoredDate,
                sFile_Ext: fileExtension, iEmpid: localStorageService.get("userProfileData").EmployeeId,
                sUserGrpCode: 'UU', sLineItemsString: '', basicInfo: angular.toJson($scope.TPEBasicInfo)

            }
        })
        .success(function (result) {
            //bootbox.dialog({
            //    closeButton: false,
            //    message: $scope.Labels.SaveMessage,
            //    title: $scope.Labels.LegalSolutionsSuite,
            //    buttons: {
            //        Yes: {
            //            label: "OK",
            //            callback: function () {
            //                window.top.location.reload();
            //            }
            //        }
            //    }

            //})
        })
        .error(function (result) {
            //showLssMessage($scope.Labels.LegalSolutionsSuite, result.responseText);
        });

    }

    $scope.InvDocCancel = function () {
        window.close();
    }


}]);