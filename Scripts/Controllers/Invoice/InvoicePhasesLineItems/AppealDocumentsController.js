lssMvcApp.controllerProvider.register("AppealDocumentsCtrl", ['$scope', '$controller', '$http', '$compile', 'commonLssService',  '$filter', function ($scope, $controller, $http, $compile, commonLssService, $filter) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) {
        commonLssService.setTitle("Appeal Documents");

        var profileData = localStorageService.get("userProfileData");
        var iInvoiceIds = localStorageService.get("selectedinvoices");
        var matterId = localStorageService.get("SelectedMatterId");
        var _selectedInvoiceIds = localStorageService.get("selectedinvoices").split(",");
        var LineItemSeq = localStorageService.get("lineItemLiSeq");
        var liseq = 0;
        if (LineItemSeq != undefined || LineItemSeq != null)
            liseq = parseInt(LineItemSeq);
 


        $scope.Labels = commonLssService.getCurrentLabels();
        $scope.DocRecCount = 0;
        $scope.RequiredFields = GetScreenRequiredFieldsLabels("InvoiceDocuments");

        $scope.AppealDocsGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Panel Invoice Appeal Documents Grid Export', 'AppealDocsGrid'));

        $scope.AppealDocsGridOptions.dataSource = new kendo.data.DataSource({            
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getAppealInvoiceDocumentsAPI,
                        type: 'POST',
                        contentType: "application/json",
                        data: JSON.stringify({
                            iEnvId: profileData.EnvId,
                            iInvoiceId: iInvoiceIds,
                            iLiseq: liseq
                        }),
                        dataType: "json",
                        cache: false,
                        success: function (result) {
                            $scope.DocRecCount = result.length;
                            options.success(result);
                        }
                    });
                }
            },
            pageSize: $scope.AppealDocsGridOptions.pageable.pageSize,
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
                        UploadedName: { type: "string" },
                        UploadedDTM: { type: "date" },
                        Docmanfiledetailsid: { type: "number" }
                    }
                }
            }
        });

        $scope.AppealDocsGridOptions.columns = [
            { field: "DocmanName", title: $scope.Labels.DocumentName, width: 200, template: '<a href="##" ng-click="openInvoiceAppealDoc(#=DocmanId#,#=Docmanfiledetailsid#,#=VersionNum#)">#=DocmanName#</a>' },
            { field: "VersionNum", title: $scope.Labels.VersionNumber },
            { field: "FileName", title: $scope.Labels.FileName, width: 250 },
            { field: "UploadedName", title: $scope.Labels.UploadedName, minScreenWidth: mobileWidth },
            { field: "UploadedDTM", title: $scope.Labels.UploadedDate, template: "#= (UploadedDTM === null?' ':kendo.toString(kendo.parseDate(UploadedDTM), 'MM/dd/yyyy'))#", minScreenWidth: mobileWidth },
            {
                command: [{
                    name: "Delete", text: "", imageClass: "k-icon k-delete",
                    click: function (e) {  //add a click event listener on the delete button
                        event.preventDefault();
                        event.stopPropagation();
                        var selectedrow = $(e.currentTarget).closest("td").closest("tr");
                        var dataItem = $('#AppealDocsGrid').data('kendoGrid').dataItem(selectedrow);
                        bootbox.dialog({
                            message: $scope.Labels.DeleteConfirmaation,
                            title: $scope.Labels.MsgTitle,
                            buttons: {
                                Yes: {
                                    label: CommonLabels.Yes,
                                    callback: function () {
                                        $.ajax({
                                            url: deleteAppealDocumentAPI,
                                            cache: false,
                                            dataType: "json",
                                            data: {
                                                iEnvId: profileData.EnvId,
                                                ifileDetailsId: dataItem.Docmanfiledetailsid
                                            },
                                            success: function (result) {
                                            },
                                            error: function (result) {
                                                result.responseText;
                                            },
                                            complete: function (e) {
                                                $scope.AppealDocsGridOptions.dataSource.read();
                                                $scope.AppealDocsGridOptions.dataSource.page(1);
                                            }
                                        });
                                    }
                                },
                                NO: {
                                    label: CommonLabels.No,
                                }
                            }
                        });

                    }
                }], title: "", width: "50px"
            }
        ];

        $scope.AppealDocsGridOptions.editable = {
            mode: "inline",
            confirmation: false
        };

        //$scope.AppealDocsGridOptions.dataBound = function (e) {
        //    commonLssService.CheckGrid('LSS Panel Invoice Appeal Documents Grid Export', 'AppealDocsGrid');
        //    $(".k-delete").unbind('click');
        //    $(".k-delete").bind('click', function (event) {
        //        event.preventDefault();
        //        event.stopPropagation();
        //        var selectedrow = $(event.currentTarget).closest("td").closest("tr");
        //        var dataItem = $('#AppealDocsGrid').data('kendoGrid').dataItem(selectedrow);
        //        bootbox.dialog({
        //            message: $scope.Labels.DeleteMsg,
        //            title: $scope.Labels.LegalSolutionsSuite,
        //            buttons: {
        //                Yes: {
        //                    label: "Yes",
        //                    callback: function () {
        //                        $.ajax({
        //                            url: deleteAppealDocumentAPI,
        //                            cache: false,
        //                            dataType: "json",
        //                            data: {
        //                                iEnvId: profileData.EnvId,
        //                                ifileDetailsId: dataItem.Docmanfiledetailsid
        //                            },
        //                            success: function (result) {
        //                            },
        //                            error: function (result) {
        //                                result.responseText;
        //                            },
        //                            complete: function (e) {
        //                                $scope.AppealDocsGridOptions.dataSource.read();
        //                                $scope.AppealDocsGridOptions.dataSource.page(1);
        //                            }
        //                        });
        //                    }
        //                },
        //                NO: {
        //                    label: "No"
        //                }
        //            }
        //        });

        //    });
        //}
        $scope.AppealDocsGridOptions.dataBound = function (e) {
            preventAction = false;
            $(".k-delete").unbind('click');
            commonLssService.CheckGrid('LSS Panel Invoice Appeal Documents Grid Export', 'AppealDocsGrid');

            $(".k-delete").bind('click', function (event) {
                event.preventDefault();
                event.stopPropagation();
                var selectedrow = $(event.currentTarget).closest("td").closest("tr");
                var dataItem = $('#AppealDocsGrid').data('kendoGrid').dataItem(selectedrow);
                bootbox.dialog({
                    message: $scope.Labels.DeleteConfirmaation,
                    title: $scope.Labels.MsgTitle,
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                $.ajax({
                                    url: deleteAppealDocumentAPI,
                                    cache: false,
                                    dataType: "json",
                                    data: {
                                        iEnvId: profileData.EnvId,
                                        ifileDetailsId: dataItem.Docmanfiledetailsid
                                    },
                                    success: function (result) {
                                    },
                                    error: function (result) {
                                        result.responseText;
                                    },
                                    complete: function (e) {
                                        $scope.AppealDocsGridOptions.dataSource.read();
                                        $scope.AppealDocsGridOptions.dataSource.page(1);
                                    }
                                });
                            }
                        },
                        NO: {
                            label: CommonLabels.No,
                        }
                    }
                });

            });
        }

        $scope.openInvoiceAppealDoc = function (DocmanId, DocmanFileDetailsId, VerNo) {
            var kendoGrid = $("#AppealDocsGrid").data("kendoGrid");
            var checkedBoxesData = $filter('filter')(kendoGrid.dataSource.data(), {
                'Docmanfiledetailsid': DocmanFileDetailsId
            });
            var dFileName = DocmanId;
            
            if (checkedBoxesData.length > 0)
            dFileName = checkedBoxesData[0].FileName;

            $http({
                method: 'GET',
                cache: false,
                url: "" + openAppealDocumentAPI + "?iEnvId=" + profileData.EnvId + "&iDocManId=" + DocmanId + "&iVersionNum=" + VerNo + "&DocManFileDetailsId=" + DocmanFileDetailsId,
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
                var filename = info[0].replace("CreplaceC", dFileName) || 'download.bin';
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

        var AddDocumentsValidator = $("#AddAppealDocuments").kendoValidator({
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
                fileRule: function (file) {
                    var isValid = true;
                    var fileVal = $("#files").val();
                    if (file.is("[name=files]")) {
                        if ($scope.files == null)
                            isValid = false;
                    }
                    return isValid;
                }
            },
            messages: {
                DocumentNameRule: $scope.Labels.DocumentNameReq,
                fileRule: $scope.Labels.FileReq,
            }
        }).data("kendoValidator");

        var formData = new FormData();
        $scope.files;
        var window;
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
            $(".k-widget.k-upload").find("ul").remove();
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
                else if ($scope.files[i].size>1000) {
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
            if (FileFilter.indexOf(e.files[0].extension) == -1) {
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
                message = message + "\u2022" + " " + e.files[0].name + " file size exceeds the maximum limit. Maximum file size upload is " + FileMaxSize / (1024 * 1024) + ' MB.<br />'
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
                formData.append("file", $scope.files1[0]);
            });
        };
        $scope.InvAppealDocSave = function () {
            if (!AddDocumentsValidator.validate()) {
                isValid = false;
                return false;
            }
            var title = $("#DocumentName").val();
            var UserName = profileData.FirstName + " " + profileData.LastName;
            var dtAuthoredDate = kendo.toString(new Date(), "MM/dd/yyyy");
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
                fileExtension = ($scope.files[0].extension).substring(1, len);
            }
            else {

                var title = "";
            }
            $http.post(insertAppealDocumentsAPI, formData,
            {
                withCredentials: false,
                headers: { 'Content-Type': undefined },
                transformRequest: angular.identity,
                params: {
                    iEnvId: profileData.EnvId, iInvoiceId: iInvoiceIds, iFoldNum: foldNumber, sDocName: title,
                    sFileName: fileName, sAuthorName: UserName, sContent_Type: fileContentType,
                    iContent_Length: fileContentLength, iDoc_Type_ID: 1, sAUTHORED_DT: dtAuthoredDate,
                    sFile_Ext: fileExtension, iEmpid: profileData.EmployeeId, iMatterId: matterId, iLiseq: liseq
                }
            })
            .success(function (result) {
                bootbox.dialog({
                    closeButton: false,
                    message: $scope.Labels.SaveMessage + result,
                    title: $scope.Labels.LegalSolutionsSuite,
                    buttons: {
                        Yes: {
                            label: "OK",
                            callback: function () {
                                $scope.AppealDocsGridOptions.dataSource.read();
                                $scope.AppealDocsGridOptions.dataSource.page(1);
                                $("#DocumentName").val(null);
                                $(".k-widget.k-upload").find("ul").remove();
                                $scope.files = null;
                            }
                        }
                    }
                })
            })
            .error(function (result) {
                showLssMessage($scope.Labels.LegalSolutionsSuite, result.responseText);
            });

        }
    });
}]);