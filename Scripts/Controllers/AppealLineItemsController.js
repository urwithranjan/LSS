lssMvcApp.controllerProvider.register("AppealLineItemsCtrl", ['$scope', '$http', '$timeout', 'commonLssService', '$sce', function ($scope, $http, $timeout, commonLssService, $sce) {
    updateTokens();

    commonLssService.setTitle("Appeal Line Items");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmAppealLineItems) != 'undefined')
            confirmLeavePage(event, $scope.frmAppealLineItems.$dirty, commonLssService.getTarget())
    });
    //Local storage Variable
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    $scope.AppealHomeData = [];
    $scope.AppealHomeData = localStorageService.get("AppealRequestData");
    var matterId = $scope.AppealHomeData[0];
    var matterName = $scope.AppealHomeData[1];
    var claimNumber = $scope.AppealHomeData[2];
    var invoiceID = $scope.AppealHomeData[3];
    $scope.AppealComments = "";
    var budgetbyComapnyExceeded = false;
    var message = "";
    var emailBody = "<HTML><HEAD></HEAD><BODY><p><b><font face='Arial' size='2' color='black'> An invoice was appealed and sent to Reconsideration by the law firm.</font></b></P><br/>" +
        "<p><font face='Arial' size='2' color='black'>Matter Name:</font><font face='Arial' size='2' color='blue'>~~A~~</font></P>" +
        "<p><font face='Arial' size='2' color='black'>Matter ID:</font><font face='Arial' size='2' color='blue'> ~~B~~</P></font>" +
        "<p><font face='Arial' size='2' color='black'>Claim Number:</font><font face='Arial' size='2' color='blue'> ~~C~~</font></P>" +
        "<p><font face='Arial' size='2' color='black'>Firm Invoice Number:</font><font face='Arial' size='2' color='blue'> ~~D~~</font></P></BODY></HTML>";

    $scope.configOptions = {};
    var subject = "Law Firm Invoice Appeal Request";
    var emailAddress;
    var isHideRowsChecked = false;
    var EmailInd;
    var AppealCommentInd = false;
    var AppealInd;
    var phrasesToCheck = [];

    getTodayDate();

    //function for today's date
    function getTodayDate() {
        var currentDate = new Date();
        var day = currentDate.getDate();
        var month = currentDate.getMonth() + 1;
        var year = currentDate.getFullYear();
        $scope.date = month + "/" + day + "/" + year;
    }

    var _invoiceId = "<invoices><invoice id = '" + invoiceID + "'/></invoices>"

    //$scope.Labels = GetScreenLocalizationLabels("AppealLineItems");
    $scope.Labels = commonLssService.getCurrentLabels();
    $(document).ready(function () {
        $scope.Notes = {};
        $scope.sourceComment = {};
        $scope.Notes.edit_comment = null;
        $scope.Notes.edit_comment_Read = null;

        //ajax call to get default appeal comment on page load.
        $http({
            method: 'GET',
            cache: false,
            async: false,
            url: appealDefaultcomment,
            params: {
                envId: Env,
                EmpId: EmployeeId,
            }

        }).success(function (data) {

            $scope.sourceComment = angular.toJson(data.Table);
            $scope.sourceComment = JSON.parse($scope.sourceComment);

            $scope.CommentData = $scope.sourceComment;
            $scope.data = {
                availableOptions: $scope.CommentData,
                selectedOption: { 'comment_id': 0, 'compliance_code': '', 'comment': '' } //This sets the default value of the select in the ui   
            };
            // $scope.$apply();
        }).error(function (data) {

        });

        //ajax call to get generic appeal phrases which are not allowed in appeal notes.
        $http({
            method: 'GET',
            cache: false,
            async: false,
            url: getAppealPhrasesAPI

        }).success(function (data) {
            phrasesToCheck = data;
        }).error(function (data) {

        });

        $scope.mainGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Appeal Line Items Grid Export', 'lineitemgrid'));

        //Appeal Grid
        $scope.mainGridOptions.dataSource = {
            transport: {
                read: {
                    url: getAppealLineitemAPI,
                    data: {
                        envId: Env,
                        employeeId: EmployeeId,
                        invoiceIds: _invoiceId
                    }
                }
            },
            pageSize: $scope.mainGridOptions.pageable.pageSize
        };

        $scope.mainGridOptions.autobind = true;

        $scope.mainGridOptions.detailTemplate = kendo.template($("#detail-template").html());

        $scope.mainGridOptions.detailExpand = function (e) {
            $scope.Notes.edit_comment = e.sender.dataItem(e.masterRow).NotesComment;
            $scope.Notes.edit_comment_Read = e.sender.dataItem(e.masterRow).NotesComment;
            $scope.Notes.edit_comment_Read = $sce.trustAsHtml("<span>" + $scope.Notes.edit_comment_Read.split('#$#').join('<p>') + "</span>");
            if ($scope.Notes.edit_comment) {
                $scope.emptyComment = false;
                $scope.Notes.commentSaveAndClearMode = false;
                $scope.PreAppealComment = false;
            } else {
                $scope.emptyComment = true;
                $scope.Notes.commentSaveAndClearMode = true;
                $scope.PreAppealComment = true;
            }
            $scope.Notes.edit_comment = "";
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }


            this.collapseRow(this.tbody.find(' > tr.k-master-row').not(e.masterRow));
        };

        $scope.mainGridOptions.dataBound = AppealGrid;


        $scope.mainGridOptions.detailInit = function (e) {

            //var dropDownData = $("#AppealCommentBox").data("kendoDropDownList");
            //dropDownData.setOptions({
            //    select: function (e) {
            //        $scope.Notes.edit_comment = $scope.Notes.edit_comment + " " + e.item[0].innerHTML;
            //        $scope.Notes.edit_comment;

            //    }
            //});

            e.detailRow.find('.k-edit-button').on('click', function () {
                $scope.Notes.commentSaveAndClearMode = true;
                $scope.$apply()
                e.detailRow.find("#AppealComment").focus().select();
            });

            e.detailRow.find('.k-delete-button').on('click', function () {
                $scope.Notes.edit_comment = "";
                $scope.$apply()
                e.detailRow.find("#AppealComment").focus();
            });

            e.detailRow.find('.k-update-button').on('click', function () {
                if (!$scope.Notes.edit_comment) {
                    showLssMessage("", "Plese fill in response comment.");
                    return;
                }

                var commentToLower = $scope.Notes.edit_comment.toLowerCase();
                var forbiddenPhrasesFound = $.grep(phrasesToCheck, function (obj) {
                    return ((obj.PhraseTypeCode == "BEG" && commentToLower.startsWith(obj.Phrase.toLowerCase())) ||
                        (obj.PhraseTypeCode == "MID" && commentToLower.includes(obj.Phrase.toLowerCase())) ||
                        (obj.PhraseTypeCode == "END" && commentToLower.endsWith(obj.Phrase.toLowerCase())) ||
                        (obj.PhraseTypeCode == "EXACT" && commentToLower === obj.Phrase.toLowerCase()));
                });

                if (forbiddenPhrasesFound.length > 0) {
                    showLssMessage("", "Successful appeals will answer the questions posed in the guideline reductions, clearing up a vague entry with a subject and purpose, etc.");
                    return;
                }

                var today = new Date();
                today = today.toLocaleString().slice(0, 10);
                today = today.replace(',', '').replace(' ', '');
                var sComment = '';
                if ($scope.emptyComment) {
                    sComment = today + ": " + localStorageService.get("userProfileData").LastName + "; " + localStorageService.get("userProfileData").FirstName + " " + $scope.Notes.edit_comment.replace(/\n/g, '\\n').replace(/"/g, '\'');
                } else {
                    sComment = $scope.Notes.edit_comment_Read + "#$#" + today + ": " + localStorageService.get("userProfileData").LastName + "; " + localStorageService.get("userProfileData").FirstName + " " + $scope.Notes.edit_comment.replace(/\n/g, '\\n').replace(/"/g, '\'');
                }


                $http({
                    method: 'GET',
                    cache: false,
                    async: false,
                    url: insertAppealComment,
                    params: {
                        envId: Env,
                        invoiceId: e.data.InvoiceId,
                        ilistSeq: e.data.liseq,
                        iblockSeq: e.data.blockseq,
                        sComment: sComment,
                        employeeId: EmployeeId,
                        sCommentTypeCd: 'AL'
                    }

                }).success(function (data) {
                    $scope.Notes.commentSaveAndClearMode = false;
                    $scope.emptyComment = false;
                    e.sender.dataItem(e.masterRow).NotesComment = $scope.Notes.edit_comment;
                }).error(function (data) {

                });



            });

            e.detailRow.find('.k-cancel-button').on('click', function () {
                var grid = $("#lineitemgrid").data("kendoGrid")
                grid.dataSource.read();

            });
        };

        $scope.mainGridOptions.columns = [
            { template: $("#Lock").html(), title: "#", width: "2%" },
            { template: $("#Datetemplate").html(), title: $scope.Labels.AppealGridDateID, width: "8%" },
            { field: "TKInitial", title: $scope.Labels.AppealGridTK, width: "4%" },
            { field: "Narrative", title: $scope.Labels.AppealGridNarrative, width: "35%" },
            { field: "CompCode", title: $scope.Labels.AppealGridCompCode, width: "4%" },
            { field: "ComplianceDesc", title: "Comp Desc", width: "15%" },
            { field: "OrginalRate", title: $scope.Labels.AppealGridorgRate, format: "{0:n2}", attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, width: "5%" },
            { field: "PaidRate", title: $scope.Labels.AppealGridPaidRate, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, format: "{0:n2}", width: "5%" },
            { field: "OrginalUnit", title: $scope.Labels.AppealGridorgUnit, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, width: "5%" },
            { field: "PaidUnit", title: $scope.Labels.AppealGridPaidUnit, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, width: "5%" },
            { field: "OrginalAmount", title: $scope.Labels.AppealGridOrgAmount, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, format: "{0:n2}", width: "5%" },
            { field: "PaidAmount", title: $scope.Labels.AppealGridPaidAmount, attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, format: "{0:n2}", width: "5%" },

        ];

        $scope.AppealCommentChange = function () {

            $scope.Notes.edit_comment = $scope.Notes.edit_comment + "  " + $scope.data.selectedOption.comment;

        }


        //Databound function for Appeal Grid
        function AppealGrid(kendoEvent) {

            var dataSource = this.dataSource;

            commonLssService.CheckGrid('LSS Appeal Line Items Grid Export', 'lineitemgrid');

            this.element.find('tr.k-master-row').each(function () {
                var row = $(this);
                var data = dataSource.getByUid(row.data('uid'));
                if (data !== undefined) {
                    if (data.flag === "L") {

                        row.find('.k-hierarchy-cell a').css({ opacity: 0.0, cursor: 'default' }).click(function (e) { e.stopImmediatePropagation(); return false; });
                        if (isHideRowsChecked === true) {
                            dataSource.remove(data);
                        }
                    }
                }

            });


        }

        //function called on check of Hide locked invoices
        $scope.Checked = function () {
            isHideRowsChecked = $scope.checked;
            var grid = $("#lineitemgrid").data("kendoGrid")
            grid.dataSource.read();

        }

        //filse upload section
        $("#files").kendoUpload({

            async: {
                saveUrl: upLoadDocDocument,
                removeUrl: "remove",
                autoUpload: false,
                withCredentials: false
            },
            multiple: false,
            localization: {
                dropFilesHere: "DropFileHere",
                uploadSelectedFiles: "Upload Document Detail"

            },
            upload: onUpload,
            select: onSelect,
            progress: onProgress,
            success: onSuccess,
            cancel: onCancel,
            error: onError,
            complete: onComplete,

        });

        $("#files").data("kendoUpload").disable();

        function onError(e) {

            $(".k-upload-files.k-reset").find("li").remove();
            $("span.k-delete").each(function () {
                $(this).closest("button").click();
            });
            var validator = $("#AddAppealDocuments").kendoValidator().data("kendoValidator");
            if (validator.validate()) {
                //bootbox.dialog({ message: $scope.Labels.AppealDocumentNotUploaded, title: "" });
                showLssNotification('Legal Solutions Suite', $scope.Labels.AppealDocumentNotUploaded, 'success');
            }
        }

        $scope.docNameChange = function () {
            if (($scope.DocumentName || '') != '') {
                $("#files").data("kendoUpload").enable();
            }
            else {
                $("#files").data("kendoUpload").disable();
            }
        }

        function onSelect(e) {
            var message = "";
            var isValid = true;
            if ((FileFilter.indexOf(e.files[0].extension.toLowerCase())) == -1) {
                message = message + "\u2022" + " " + e.files[0].name + " " + '- Invalid File Extension<br />'
                setTimeout(function () {
                    bootbox.alert({
                        message: message, title: "Warning", className: "Upload"
                    });
                }, 500);

                e.preventDefault();
                isValid = false;

            }
            else if ((e.files[0].size > FileMaxSize) == 1) {
                message = message + "\u2022" + " " + e.files[0].name + " file size exceeds the maximum limit. Maximum file size upload is " + FileMaxSize / (1024 * 1024) + ' MB.<br />'
                setTimeout(function () {
                    bootbox.alert({
                        message: message, title: "Warning", className: "Upload"
                    });
                }, 500);

                e.preventDefault();
                isValid = false;
            }
            if (isValid)
                e.sender.element.closest('.k-upload').find('.k-upload-status.k-upload-status-total').show();
        }

        function onComplete(e) {
            e.sender.element.closest('.k-upload').find('.k-upload-status.k-upload-status-total').hide();
        }
        function onProgress(e) {


        }
        function onCancel(e) {

        }
        function onSuccess(e) {
            $scope.$apply(function () {
                $scope.hideLoading = false;
            });

            //bootbox.dialog({ message: $scope.Labels.AppealDocumentUploaded + e.response, title: "" });
            showLssNotification('Legal Solutions Suite', $scope.Labels.AppealDocumentUploaded + e.response, 'success');

            $(".k-upload-files.k-reset").find("li").remove();
            $("span.k-delete").each(function () {
                $(this).closest("button").click();
            });
            var grid = $("#GridOptions").data("kendoGrid");
            grid.dataSource.read();
            $("#files").data("kendoUpload").disable();
        }


        function onUpload(e) {
            var validator = $("#AddAppealDocuments").kendoValidator().data("kendoValidator");
            if (validator.validate()) {
                var xhr = e.XMLHttpRequest;
                if (xhr) {
                    xhr.addEventListener("readystatechange", function (e) {
                        if (xhr.readyState == 1 /* OPENED */) {
                            CheckJWTExpirationAndIssueNewToken();//LSS-7559;
                            var userProfileData = localStorageService.get("userProfileData");
                            if (userProfileData !== undefined && userProfileData !== null)
                                xhr.setRequestHeader('Authorization', "Bearer " + userProfileData.Token);
                        }
                    });
                }
                var Type;
                var iEnvId = localStorageService.get("userProfileData").EnvId;
                var UserId = localStorageService.get("userProfileData").EmployeeId;
                var documentName = $("#documentName").val();
                var author = $("#author").val();
                var description = $("#description").val();
                var authordate = $scope.date;
                var Name = e.files[0].name;
                Name = Name.replace(/[^\w\s\.\-\+\,\'\(\)\$]/gi, '');
                Type = e.files[0].rawFile.type;


                if (Type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
                    Type = 'application/msword';
                }
                //LSS-10786 start
                else (Type === "")
                {
                    Type = 'application/octet-stream';
                }
                //LSS-10786 end


                Size = e.files[0].size;
                var len = e.files[0].extension.length;
                Extension = (e.files[0].extension.toLowerCase()).substring(1, len);

                e.sender.options.async.saveUrl = "" + uploadAppealDocument + "?" + commonLssService.IsmUrlEncode("envId=" + iEnvId + "&matterId=" + matterId + "&docName=" + documentName.replace("'", "\'").replace(/#/g, "%23") + "&fileName=" + Name.replace("'", "\'").replace("&#39;", "\'").replace(/#/g, "%23") + "&authorName=" + author + "&fileDesc=" + description + "&fileKeywords='' &userId=" + UserId + "&contentType=" + Type + "&contentLength=" + Size + "&docTypeID=1&authorDate=" + authordate + "&fileExt=" + Extension + "&invoiceID=" + invoiceID + "&iLiseq=" + 0);
                $("#documentName").val('');
                $("#author").val('');
                $("#description").val('');


            }
        }

        //file upload grid datasource
        var docGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Appeal Document Grid Export', 'GridOptions'));

        var DocumentDataSource = new kendo.data.DataSource({
            transport: {
                read: {
                    url: getAppealDocuments,
                    dataType: "json"
                },

                parameterMap: function (options, operation) {

                    if (operation === "read") {

                        return {
                            envId: Env,
                            invoiceIds: invoiceID
                        }

                    }

                }
            },
            batch: true,
            pageSize: docGridOptions.pageable.pageSize,


        });

        //fileupload grid
        $("#GridOptions").kendoGrid({
            dataSource: DocumentDataSource,
            sortable: docGridOptions.sortable,
            pageable: docGridOptions.pageable,
            dataBound: gridDataBound,
            columnMenu: docGridOptions.columnMenu,
            selectable: docGridOptions.selectable,
            scrollable: docGridOptions.scrollable,
            groupable: docGridOptions.groupable,
            reorderable: docGridOptions.reorderable,
            filterable: docGridOptions.filterable,
            columnMenuInit: docGridOptions.columnMenuInit,
            columns: [
                { field: "DocmanFileDetailId", title: "DocmanFileDetailId", hidden: true },
                { field: "Version", title: $scope.Labels.AppealGridVersion },
                { field: "UploadedDate", title: $scope.Labels.AppealGridDate },
                { field: "FileName", template: $("#DownloadDocument").html(), title: $scope.Labels.AppealGridFileName },
                { field: "UploadedName", title: $scope.Labels.AppealGridAuthor },
                { field: "DocmanName", title: $scope.Labels.AppealGridDocumentName },
                { template: $("#DeleteDocument").html(), title: " " }
            ]
        });


        //fileupload grid databound function
        function gridDataBound(e) {
            commonLssService.CheckGrid('LSS Appeal Document Grid Export', 'GridOptions');
            var grid = e.sender;
            if (grid.dataSource.total() == 0) {
                var colCount = grid.columns.length;
                $(e.sender.wrapper)
                    .find('tbody')
                    .append('<tr class="kendo-data-row"><td colspan="' + colCount + '" class="no-data">There is no documents attached to this invoice.</td></tr>');
            }
        };

        //function for remove button click
        var kendoGrid = $("#GridOptions").data("kendoGrid");
        kendoGrid.table.on("click", ".deletedocument", deleteRow);
        kendoGrid.table.on("click", ".downloaddocument", downloaddocument);

        //function for delete document detail
        function deleteRow(e) {
            fileDetailId = parseInt(e.target.id);
            $http({
                method: 'GET',
                cache: false,
                url: deleteAppealDocument,
                params: {
                    envId: Env,
                    fileDetailId: fileDetailId
                }

            }).success(function (data) {

                setTimeout(function () {
                    var grid = $("#GridOptions").data("kendoGrid").dataSource
                    grid.read();
                }, 1000);
                //bootbox.dialog({ message: $scope.Labels.AppealDocumentDeleted, title: "" });
                showLssNotification('Legal Solutions Suite', $scope.Labels.AppealDocumentDeleted, 'success');

            }).error(function (data) {

            });
        }


        //function to download document detail
        function downloaddocument(e) {
            fileDetailId = parseInt(e.target.id);
            Env = Env;
            var dFileName = e.currentTarget.innerText;

            $http({
                method: 'GET',
                cache: false,
                url: "" + appealdownloaddocument + "?envId=" + Env + "&docmanFileId=" + fileDetailId + "",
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
                var str = info[0].replace(/~/gi, ' ');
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
                    var urlCreator = window.URL || window.webkitURL || window.mozURL || window.msURL;
                    if (urlCreator) {
                        // Try to use a download link
                        var link = document.createElement('a');
                        if ('download' in link) {
                            // Try to simulate a click
                            try {
                                // Prepare a blob URL
                                console.log("Trying download link method with simulated click ...");
                                var blob = new Blob([data], { type: contentType });
                                var url = urlCreator.createObjectURL(blob);
                                link.setAttribute('href', url);

                                // Set the download attribute (Supported in Chrome 14+ / Firefox 20+)
                                link.setAttribute("download", filename);

                                // Simulate clicking the download link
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
                            // Fallback to window.location method
                            try {
                                // Prepare a blob URL
                                // Use application/octet-stream when using window.location to force download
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

                    // Fallback to window.open method
                    console.log("No methods worked for saving the arraybuffer, using last resort window.open");
                    window.open(httpPath, '_blank', '');
                }
                /******************/


            }).error(function (data, status) {

                console.log("Request failed with status: " + status);

            });
        }

        //SB
        $scope.OpenDocument = function (Liseq) {
            var params = {
                "LiSeq": Liseq
            };
            commonLssService.setPopupParameters(params);
            var _url = returnAppUrl(true) + "/Views/Invoice/AppealLineItems/AppealLineItemsUploadDocument.html?POPUP=true";
            commonLssService.showInModalWindow($("#AppealLineItemsDocumentUpload"), $scope.AppealLineItemsDocumentUpload, "Appeal Line Item Upload Document", _url, $(window).width() - 500 + "px", $(window).height() - 100 + "px", null, $scope.OnDocClose);
        }

        //
        $scope.OnDocClose = function () {
            var grid = $("#lineitemgrid").data("kendoGrid")
            grid.dataSource.read();
        }


        //function is called on click of Release and Return button
        $scope.ReleaseAppealLock = function () {
            $http({
                method: 'GET',
                cache: false,
                url: releaseAppealInvoice,
                params: {
                    envId: Env,
                    invoiceIds: invoiceID,
                    empId: EmployeeId
                }

            }).success(function (data) {

                //will return to invoice Appeal Home Page
                window.location.href = returnFullUrl('/Invoice/AppealHome');

            }).error(function (data) {

            });
        }


        //function is called on click of  Return button
        $scope.ReturnAppeal = function () {
            //will return to invoice Appeal Home Page
            window.location.href = returnFullUrl('/Invoice/AppealHome');
        }


        //function is called on click of complete button
        $scope.CompleteAppeal = function () {
            let isCompleteAppealClicked = $('#CompleteAppealButton').prop('disabled');
            if (isCompleteAppealClicked == false) {
                $('#CompleteAppealButton').prop('disabled', true);
                budgetbyComapnyExceeded = CheckCompanyBudgetExceedsForInvoiceMatter();
                if (budgetbyComapnyExceeded) {

                    $.ajax({
                        url: getCurrentMilestoneAPI,
                        data: {
                            EnvId: Env,
                            InvoiceId: invoiceID
                        },
                        dataType: "json",
                        async: false,
                        cache: false,
                        success: function (result) {
                            $scope.CurrentMilestone = result;
                            bootbox.dialog({
                                message: $scope.Labels.PLIAP_BudgetExceeded,
                                title: $scope.Labels.LegalSolutionsSuite,
                                buttons: {
                                    Ok: {
                                        label: CommonLabels.Ok,
                                        callback: function () {
                                            $.ajax({
                                                url: cancelReconsiderAPI,
                                                type: 'POST',
                                                contentType: "application/json",
                                                data: JSON.stringify({
                                                    envId: Env,
                                                    invoiceid: invoiceID,
                                                    employeeId: EmployeeId,
                                                    CurrentMilestone: $scope.CurrentMilestone
                                                }),
                                                dataType: "json",
                                                async: true,
                                                cache: false,
                                                success: function (result) {
                                                    window.parent.location.href = returnFullUrl('/Invoice/AppealHome');
                                                },
                                                error: function (result) {
                                                    console.log(result.responseText);
                                                }
                                            });
                                        }
                                    }
                                }
                            });
                        },
                        error: function (result) {
                            console.log(result);
                        }
                    });
                }
                else {
                    $.ajax({
                        url: checkAppealEmailInd,
                        type: 'POST',
                        contentType: "application/json",
                        data: JSON.stringify({
                            envId: Env,
                            invoiceID: invoiceID
                        }),
                        dataType: "json",
                        cache: false,
                        success: function (result) {
                            AppealInd = result;
                            AppealComment()
                        }
                    });
                }
            }
        }

        //function to check if atleast one line item has appeal comment
        function AppealComment() {

            $http({
                method: 'GET',
                cache: false,
                url: getAppealLineitemAPI,
                params: {
                    envId: Env,
                    employeeId: EmployeeId,
                    invoiceIds: _invoiceId

                }

            }).success(function (Data) {
                var length = Data.length;
                for (i = 0; i < length; i++) {

                    if (Data[i].flag !== "L" && Data[i].AppealInd === "Y") {
                        AppealCommentInd = true;
                        break;
                    }
                }
                if (AppealInd === "Y") {
                    //will call function which will open email pop up
                    if (AppealCommentInd === true) {
                        AppealEmailConfirmation()
                    }
                    else {
                        // bootbox.dialog({ message: $scope.Labels.AppealCommentMandatory, title: "" });
                        $('#CompleteAppealButton').prop('disabled', false);
                        showLssNotification('Legal Solutions Suite', $scope.Labels.AppealCommentMandatory, 'error');

                    }

                }
                else {

                    //will call complete invoice api without sending email
                    if (AppealCommentInd === true) {
                        $scope.CompleteAppealwithoutemail()
                    }
                    else {
                        // bootbox.dialog({ message: $scope.Labels.AppealCommentMandatory, title: "" });
                        $('#CompleteAppealButton').prop('disabled', false);
                        showLssNotification('Legal Solutions Suite', $scope.Labels.AppealCommentMandatory, 'error');
                    }

                }

            }).error(function (data) {

            });
        }

        function CheckCompanyBudgetExceedsForInvoiceMatter() {
            $.ajax({
                url: CheckCompanyBudgetExceedsForMatterAPI,
                data: {
                    iEnvId: Env,
                    MatterId: matterId,
                    InvoiceId: invoiceID,
                    phase: "APL"
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    budgetbyComapnyExceeded = result;
                },
                error: function (result) {
                    console.log(result);
                }
            });

            return budgetbyComapnyExceeded;
        }

        //function to call api when email indicator is not "Y"S
        $scope.CompleteAppealwithoutemail = function () {
            var invoID = localStorageService.get("AppealRequestData")[3];
            $http({
                method: 'GET',
                cache: false,
                url: completeAppealwithoutEmail,
                params: {
                    envId: Env,
                    xEmployeeId: EmployeeId,
                    invoiceid: invoID,
                    xMilestone: "APL",
                    xLockedId: 0,
                    xAssignedEmpId: 0

                }
            }).
                success(function (Data) {
                    showLssNotification('', $scope.Labels.PLIAP_AppealSuccessfulMsg, 'success');
                    //will return to invoice Appeal Home Page
                    window.parent.location.href = returnFullUrl('/Invoice/AppealHome');
                    //Will close dialog box
                    window.parent.$("#AppealNotification").data("kendoWindow").close();
                    //var window = $("#AppealNotification").data("kendoWindow");
                    //window.close();

                }).error(function (data) {

                });
        }

        //Appeal Email Window Popup
        function AppealEmailConfirmation() {
            $('#EmailInd').prop('checked', true);
            $("#AppealEmailtext").show();
            $("#AppealEmailLabel").show();
            ChecktoEmailAddress();
            //AppealEmailNotification
            $("#AppealNotification").kendoWindow({
                height: "50%",
                title: "Complete Appeal",
                visible: false,
                modal: true,
                width: "40%",
                close: function (e) { $('#CompleteAppealButton').prop('disabled', false);}
                }).data("kendoWindow");
            var window = $("#AppealNotification").data("kendoWindow");
            window.center();
            window.open();
        }
        $('#EmailInd').change(function () {
            EmailInd = $('#EmailInd')[0].checked;
            if (EmailInd === false) {
                $("#AppealEmailtext").hide();
                $("#AppealEmailLabel").hide();

            }
            else {
                $("#AppealEmailtext").show();
                $("#AppealEmailLabel").show();

            }
        });

        function ChecktoEmailAddress() {
            $http({
                method: 'GET',
                cache: false,
                url: GetAppealEmailAddressAPI,
                params: {
                    envID: Env,
                    invoiceId: invoiceID,
                }

            }).success(function (Data) {
                $scope.Emailvalidation = Data;
                $("#AppealEmailtext").val(Data);
            }).error(function (data) {

            });
        }
        //var validator = $("#divmails").kendoValidator({
        //    rules: {
        //        ToEmailRule: function (input) {
        //            var isValid = true;
        //            var ToEmail = $('#AppealEmailtext').val();
        //            if (input.is("[id=AppealEmailtext]")) {
        //                if (typeof ToEmail == null || ToEmail == "")
        //                    isValid = false;
        //            }
        //            return isValid;
        //        },


        //        ToEmailValidRule: function (input) {
        //            var isValid = true;
        //            var ToEmailVal = $('#AppealEmailtext').val();
        //            if (input.is("[id=AppealEmailtext]")) {
        //                if (ToEmailVal != "" && !isValidEmailAddress(ToEmailVal))
        //                    isValid = false;
        //            }
        //            return isValid;
        //        },



        //    },
        //    messages: {
        //        ToEmailRule: $scope.Labels.ToMailmisRequired,
        //        ToEmailValidRule: $scope.Labels.ToMailmisInvalid,

        //    }


        //}).data("kendoValidator");
        var validator = ValidateEmail()
        //function called when completeAppeal button is clicked from popup.
        $("#CompleteAppeal").click(function () {
            let isCompleteAppealEmailClicked = $('#CompleteAppeal').prop('disabled');
            if (isCompleteAppealEmailClicked == false) {
                $('#CompleteAppeal').prop('disabled', true);
                $('#CompleteAppealButton').prop('disabled', false);
                EmailInd = $('#EmailInd')[0].checked;
                if (EmailInd === true) {
                    emailAddress = $("#AppealEmailtext")[0].value;
                    if (!isValidEmailAddress(emailAddress)) { validator.isValid = false; }

                    if (validator.validate()) {
                        bootbox.dialog({
                            message: "Are you sure you want to complete this Appeal and return to the Appeal invoice page?",
                            title: "",
                            className: "AppealNotification",
                            buttons: {
                                Yes: {
                                    label: "Yes",
                                    callback: function () {
                                        CompleteAppealProcess()
                                    }
                                },
                                NO: {
                                    label: "No",
                                    callback: function () {
                                        $('#CompleteAppeal').prop('disabled', false);
                                    }
                                }
                            }
                        });
                    }
                    else {
                        $('#CompleteAppeal').prop('disabled', false);
                    }
                }
                else {
                    $scope.CompleteAppealwithoutemail()
                }
            }

        });

        function CompleteAppealProcess() {
            goCompeleteThisAppeal();
            var window = $("#AppealNotification").data("kendoWindow");
            window.close();
        }

        //function to validate email address
        function isValidEmailAddress(emailAddress) {
            var emailAddresses = emailAddress.split(new RegExp("[,;]"));
            var len = emailAddresses.length;
            for (var i = 0; i < len; i++) {
                var email = emailAddresses[i];
                if (!isValidEmailAddress1(email)) {
                    return false;
                    break;
                }
            }
            return true;
        }


        function isValidEmailAddress1(email) {
            var reg = /^\w+([-+.']\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/;
            if (reg.test(email)) {
                return true;
            }
            else {
                return false;
            }
        }

        function goCompeleteThisAppeal() {
            var xBody = emailBody;

            var _MatterName = localStorageService.get("AppealRequestData")[1];
            var _MatterNum = localStorageService.get("AppealRequestData")[0];
            var _ClaimNumber = localStorageService.get("AppealRequestData")[2];
            var _FirmInvoiceNumber = localStorageService.get("AppealRequestData")[4];
            xBody = xBody.replace(/~~A~~/i, _MatterName);
            xBody = xBody.replace(/~~B~~/i, _MatterNum);
            xBody = xBody.replace(/~~C~~/i, _ClaimNumber);
            xBody = xBody.replace(/~~D~~/i, _FirmInvoiceNumber);

            $http({
                method: 'GET',
                cache: false,
                url: sendAppealEmailNotification,
                params: {
                    envId: Env,
                    xToAddress: emailAddress,
                    xSubject: subject,
                    xEmailbody: xBody,
                    xFromEmailAddr: "email@email.com",
                    xLetterType: "RA",
                    invoiceId: invoiceID,
                    userId: localStorageService.get("userProfileData").EmployeeId
                }

            }).
                success(function (Data) {
                    $scope.CompleteAppealwithoutemail();
                    $("#AppealEmailtext")[0].value = "";
                    //Will close dialog box
                    var window = $("#AppealNotification").data("kendoWindow");
                    window.close();
                }).error(function (data) {

                });
        }

        $("#CancelAppeal").click(function () {
            $("#AppealEmailtext")[0].value = "";
            var window = $("#AppealNotification").data("kendoWindow");
            window.close();
        });
    });

    function ValidateEmail() {

        var mailFrom = $("#divmails").find("#mailFrom")[0];
        var FromEmailVal = commonLssService.getEmailFromAddress(localStorageService.get("userProfileData").UserEmail);
        mailFrom.val = FromEmailVal;

        var validator = $("#divmails").kendoValidator({
            rules: {
                FromEmailRule: function (input) {
                    var isValid = true;
                    var fromemail = $('#mailFrom')[0].val;
                    if (input.is("[id=mailFrom]")) {
                        if (typeof fromemail == null || fromemail == "")
                            isValid = false;
                    }
                    return isValid;
                },

                FromEmailValidRule: function (input) {
                    var isValid = true;
                    var FromEmailVal = $('#mailFrom')[0].val;
                    if (input.is("[id=mailFrom]")) {
                        if (FromEmailVal != "" && !commonLssService.isValidEmailAddress(FromEmailVal))
                            isValid = false;
                    }
                    return isValid;
                },
                ToEmailRule: function (input) {

                    var isValid = true;
                    var toemail = $('#AppealEmailtext').val();
                    if (input.is("[id=AppealEmailtext]")) {
                        if (typeof toemail == null || toemail == "")
                            isValid = false;
                    }
                    return isValid;
                },

                ToEmailValidRule: function (input) {

                    var isValid = true;
                    var ToEmailVal = $('#AppealEmailtext').val();
                    if (input.is("[id=AppealEmailtext]")) {
                        if (ToEmailVal != "" && !commonLssService.isValidEmailAddress(ToEmailVal))
                            isValid = false;
                    }
                    return isValid;
                }

            },
            messages: {
                FromEmailRule: $scope.Labels.lblFromEmail,
                FromEmailValidRule: $scope.Labels.lblFromEmailValid,//"From Email Address is not valid.",
                ToEmailRule: $scope.Labels.lblToRule,//"To Email Address is required.",//$scope.Labels.ToMailmisRequired,
                ToEmailValidRule: $scope.Labels.lblToEmailValid,//"To Email Address is not valid." //$scope.Labels.ToMailmisInvalid
            }


        }).data("kendoValidator");

        return validator;
    }
}]);