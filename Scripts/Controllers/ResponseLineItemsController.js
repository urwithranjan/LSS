lssMvcApp.controllerProvider.register("ResponseLineItemsCtrl", ['$scope', '$compile', '$http', '$timeout', 'commonLssService', function ($scope, $compile, $http, $timeout, commonLssService) {
    updateTokens();
    commonLssService.setTitle("Response Line Items");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmResponseLineItems) != 'undefined')
            confirmLeavePage(event, $scope.frmResponseLineItems.$dirty, commonLssService.getTarget())
    });
    $scope.showMailPanel = false;
    //Local storage Variable
    var profileData = localStorageService.get("userProfileData");
    var Env = profileData.EnvId;
    var EmployeeId = profileData.EmployeeId;
    var UserEmail = profileData.UserEmail;
    $scope.Author = profileData.UserName;
    $scope.ResponseHomeData = [];
    $scope.ResponseHomeData = localStorageService.get("ResponseRequestData");
    var matterId = $scope.ResponseHomeData[1];
    var matterName = $scope.ResponseHomeData[2];
    var claimNumber = $scope.ResponseHomeData[3];
    var invoiceID = $scope.ResponseHomeData[4];

    var isHideRowsChecked = false;
    $scope.ShowOnlyFRlineitemsinFirmResponse = "N";
    var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
    $scope.ShowOnlyFRlineitemsinFirmResponse = systemParentCoOptions[0].ShowOnlyFRlineitemsinFirmResponse;
    if (systemParentCoOptions[0].ShowOnlyFRlineitemsinFirmResponse == "Y") 
    {
        $scope.checked = true;
        isHideRowsChecked = true;
    }
    var EmailInd;
    var ResponseCommentInd = false;
    var ResponseInd;

    getTodayDate();
    $scope.showMail = function () {
        $scope.showMailPanel = true;
        SetFocus('mailTo', 1000, 1);
    }
    $scope.closeReport = function () {
        $scope.showMailPanel = false;

    };
    //function for today's date
    function getTodayDate() {
        var currentDate = new Date();
        var day = currentDate.getDate();
        var month = currentDate.getMonth() + 1;
        var year = currentDate.getFullYear();
        $scope.date = month + "/" + day + "/" + year;
    }

    $scope.configOptions = {};

    //function to validate email address
    function isValidEmailAddress(emailAddress) {
        var rc = true;
        var emailAddrArray = emailAddress.split(new RegExp("[,;]"));
        var len_emailAddr = emailAddrArray.length;
        for (var ij = 0; ij < len_emailAddr; ij++) {
            if (isValidEmailAddress1(emailAddrArray[ij]) === false) {
                rc = false;
            }
        }
        return rc;
    }


    function isValidEmailAddress1(emailPart) {

        var re = /^.+@[a-zA-Z0-9_-]+.+(\.\w+)+$/;
        var count = 0;
        var cntReg = 0;
        if (re.test(emailPart.replace(/^\s+|\s+$/g, "")) == true) {
            for (cntReg = 0; cntReg < emailPart.length; cntReg++) {
                if (emailPart.charAt(cntReg) === '@')
                    count = count + 1;
                if (count > 1)
                    break;
            }
            if (count > 1) return false;
            else return true;
        }
        else
            return false;

    }

    var _invoiceId = "<invoices><invoice id = '" + invoiceID + "'/></invoices>"

    //$scope.Labels = GetScreenLocalizationLabels("ResponseLineItems");
    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.letterInfoSource = new kendo.data.DataSource({
        transport: {
            read: {
                url: getNotificationLetterDataAPI,
                dataType: 'json',
                data: {
                    envId: Env,
                    invoiceId: invoiceID,
                    matterId: matterId
                }
            }
        },
        autoSync: true,
        requestEnd: function (e) {
            $scope.LetterData = e.response;

            var letterLineItems = [];
            var lastItemIndex = -1;

            $.each($scope.LetterData.NotificationLetterLineItems, function (index, value) {
                if ((lastItemIndex > -1) && (letterLineItems[letterLineItems.length - 1].LiSeq == value.LiSeq)) {
                    letterLineItems[letterLineItems.length - 1] = value;
                } else {
                    letterLineItems.push(value);
                }
                lastItemIndex = letterLineItems.length - 1;
            });

            $scope.LetterData.NotificationLetterLineItems = letterLineItems;

            var firstLine = $scope.LetterData.NotificationLetterLineItems[0];
            $scope.FormatToMail = $scope.LetterData.LetterFormat.ResponseMail;

            $scope.LetterData.LetterFormat.Subject = firstLine.MatterName + " - " + firstLine.FirmInvoiceNo;
            $scope.LetterData.CurrentDate = $scope.date;

            $scope.LetterData.Re = firstLine.MatterName + " - " + firstLine.MatterId;
            $scope.LetterData.Invoice = firstLine.FirmInvoiceNo;
            $scope.LetterData.InvoiceDt = firstLine.InvoiceDt;
            $scope.LetterData.ClaimNumber = firstLine.ClaimNo;

            $scope.LetterData.AdditionalData = "";
        }
    });

    setTimeout(function () { $scope.letterInfoSource.read(); }, 1000);

    $scope.print = function () {
 
        w = window.open();
        w.document.write($('#ResponseNotificationLetterBody').html());
        w.print();
        w.close();
    }

    var validator = ValidateEmailAddress();

    $scope.maillBCC = "";
    $scope.sendMail = function () {

        var EmailEntryText = $('#EmailEntryText').val();
        var mailTo = $("#mailTo")[0].value;
        if (!isValidEmailAddress(mailTo)) {
            showLssMessage("", "At least one valid email address is required in the 'To' field");
            return;
        }
        if (validator.validate()) {
            if ($scope.LetterData.LetterFormat.ResponseMail.indexOf($scope.FormatToMail) < 0) {
                $scope.FormatToMail = ';' + $scope.FormatToMail;
            }
            else {
                $scope.FormatToMail = '';
            }

            $('#ResponseNotification').find('textarea').eq(1).text($scope.LetterData.AdditionalData);
            $scope.EmailEntryText = "";
            $("#addInfoDiv").replaceWith('<div class="form-group" style="margin-left:2px;">' + $('#additionalInfo').val() + '</div>');
            var body = $("#ResponseNotification").data("kendoWindow").element[0].children[3].outerHTML;
            body = body.trim().replace(/>\s+</g, '><');
            $timeout(function () {
                var dataJSON = {
                    envId: Env,
                    invoiceId: invoiceID,
                    strTo: $scope.LetterData.LetterFormat.ResponseMail + $scope.FormatToMail,
                    strFrom: UserEmail,
                    strCC: $scope.LetterData.LetterFormat.CCMail,
                    strBCC: $scope.maillBCC,
                    strSubject: $scope.LetterData.LetterFormat.Subject,
                    strBodyMsg: body,
                    addInfo: $('#additionalInfo').val(),
                    textentryarea: EmailEntryText,
                    MatterId: matterId,
                    EmpId: EmployeeId,
                    DateCreated: $scope.date,
                    AuthoredBy: $scope.Author
                };

                $.ajax({
                    type: 'POST',
                    url: sendResponseEmailAPI,
                    data: JSON.stringify(dataJSON),
                    contentType: 'application/json; charset=utf-8',
                    dataType: 'json',
                    async: false,
                    success: function (result) {
                        $scope.CompleteResponsewithoutemail()
                        //Will close dialog box
                        var window = $("#ResponseNotification").data("kendoWindow");
                        window.close();
                    },
                    error: function (result) {
                        alert("Unable to send Email.");
                    }
                });

                //$.ajax({
                //    url: sendResponseEmailAPI,
                //    data: {
                //        envId: Env,
                //        invoiceId: invoiceID,
                //        strTo: $scope.LetterData.LetterFormat.ResponseMail,
                //        strFrom: UserEmail,
                //        strCC: $scope.LetterData.LetterFormat.CCMail,
                //        strSubject: $scope.LetterData.LetterFormat.Subject,
                //        strBodyMsg: body.outerHTML
                //    },
                //    dataType: "json",
                //    async: false,
                //    success: function (result) {
                //        $scope.CompleteResponsewithoutemail()
                //        //Will close dialog box
                //        var window = $("#ResponseNotification").data("kendoWindow");
                //        window.close();
                //    },
                //    error: function (result) {
                //        alert("Unable to send Email.");
                //    }
                //});
            });
        }
    }

    //$(document).ready(function () {
        $scope.Notes = {};
        $scope.sourceComment = {};
        $scope.Notes.edit_comment = null;
        $scope.Notes.edit_notice_comment = null;
        $scope.Notes.edit_date = null;

        $.ajax({
            url: responseDefaultComment,
            data: {
                envId: Env,
                EmpId: EmployeeId,
            },
            dataType: "json",
            cache: false,
            async: false,
            success: function (result) {
                $scope.sourceComment = angular.toJson(result.Table);
                $scope.sourceComment = JSON.parse($scope.sourceComment);
            }
        });

        //Response Grid
        $scope.mainGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Response Line items Grid Export', 'lineitemgrid'));
        $scope.mainGridOptions.dataSource = {
            transport: {

                read: {
                    url: getResponseLineitemAPI,
                    data: {
                        envId: Env,
                        employeeId: EmployeeId,
                        invoiceIds: _invoiceId
                    }

                }
            },
            pageSize: $scope.mainGridOptions.pageable.pageSize
        };

        $scope.mainGridOptions.detailTemplate = kendo.template($("#detail-template").html());

        $scope.mainGridOptions.detailExpand = function (e) {
            $scope.Notes.edit_comment = e.sender.dataItem(e.masterRow).AppealLetterComment;
            $scope.Notes.edit_notice_comment = e.sender.dataItem(e.masterRow).NotesComment;
            $scope.Notes.edit_date = e.sender.dataItem(e.masterRow).LastUpdatedDtm.split(" ")[0];
            if (!$scope.Notes.edit_date) {
                $scope.Notes.edit_date = $scope.date;
            }
            if ($scope.Notes.edit_comment) {
                $scope.emptyComment = false;
                $scope.Notes.commentSaveAndClearMode = false;
            } else {
                $scope.emptyComment = true;
                $scope.Notes.commentSaveAndClearMode = true;
            }
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply(function () {
                    $scope.hideLoading = false;
                });
            }

            this.collapseRow(this.tbody.find(' > tr.k-master-row').not(e.masterRow));
        };

        $scope.mainGridOptions.dataBound = ResponseGrid;
        $scope.mainGridOptions.detailInit = function (e) {
            var dropDownData = $("#ResponseCommentBox").data("kendoDropDownList");
            dropDownData.setOptions({
                select: function (e) {
                    $scope.Notes.edit_comment = $scope.Notes.edit_comment + " " + e.item[0].innerHTML;
                    //$scope.Notes.edit_comment;
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }

                }
            });

            e.detailRow.find('.k-edit-button').on('click', function () {
                $scope.Notes.commentSaveAndClearMode = true;
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
                e.detailRow.find("#ResponseComment").focus().select();
            });

            e.detailRow.find('.k-delete-button').on('click', function () {
                $scope.Notes.edit_comment = "";

                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
                e.detailRow.find("#ResponseComment").focus();
            });

            e.detailRow.find('.k-update-button').on('click', function () {
                if (!$scope.Notes.edit_comment) {
                    showLssMessage("", "Plese fill in response comment.");
                    return;
                }

                $.ajax({
                    url: insertResponseComment,
                    data: {
                        envId: Env,
                        invoiceId: e.data.InvoiceId,
                        ilistSeq: e.data.liseq,
                        iblockSeq: e.data.blockseq,
                        sComment: $scope.Notes.edit_comment,
                        employeeId: EmployeeId,
                        lastUpdatedDate: $scope.Notes.edit_date,
                        sCommentTypeCd: 'RC'
                    },
                    dataType: "json",
                    cache: false,
                    async: false,
                    success: function (result) {
                        $scope.Notes.commentSaveAndClearMode = false;
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                        $scope.emptyComment = false;
                        e.sender.dataItem(e.masterRow).AppealLetterComment = $scope.Notes.edit_comment;
                        e.sender.dataItem(e.masterRow).LastUpdatedDtm = $scope.Notes.edit_date;

                        var letterLineItem = $.grep($scope.LetterData.NotificationLetterLineItems, function (n, i) {
                            return (n.LiSeq == e.data.liseq);
                        })[0];
                        letterLineItem.ResponseComment = $scope.Notes.edit_comment;
                        $("#lineitemgrid").data("kendoGrid").dataSource.read();
                    },
                    error: function (data) {

                    }
                });

            });

            e.detailRow.find('.k-cancel-button').on('click', function () {
                var grid = $("#lineitemgrid").data("kendoGrid")
                grid.dataSource.read();

            });
        };

        $scope.mainGridOptions.columns = [
                  { field: "liseq", title: "#", width: 50, template: kendo.template($('#Liseqtemplate').html()) },
                  { field: "Date", template: $("#Datetemplate").html(), title: $scope.Labels.ResponseGridDateID, width: 100 },
                  { field: "TKInitial", title: $scope.Labels.ResponseGridTK, width: 70 },
                  { field: "Narrative", title: $scope.Labels.ResponseGridNarrative },
                  {
                      field: "CompCode", title: $scope.Labels.ResponseGridCompCode, width: 300,
                      attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, minScreenWidth: mobileWidth
                  },
                  {
                      field: "OrginalRate", title: $scope.Labels.ResponseGridorgRate, width: 100, minScreenWidth: tabletWidth, format: "{0:n2}",
                      attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
                  },
                  {
                      field: "OrginalUnit", title: $scope.Labels.ResponseGridorgUnit, width: 100, minScreenWidth: tabletWidth,
                      attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
                  },
                  {
                      field: "OrginalAmount", title: $scope.Labels.ResponseGridOrgAmount, width: 100, minScreenWidth: tabletWidth, format: "{0:n2}",
                      attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
                  }
        ];


        //Databound function for Response Grid
    function ResponseGrid(kendoEvent) {
            commonLssService.CheckGrid('LSS Response Line items Grid Export', 'lineitemgrid');
            var dataSource = this.dataSource;

            this.element.find('tr.k-master-row').each(function () {
                var row = $(this);
                var data = dataSource.getByUid(row.data('uid'));
                if (data !== undefined) {
                    if (!data.NotesComment) {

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


        function onError(e) {

            $(".k-upload-files.k-reset").find("li").remove();
            $("span.k-delete").each(function () {
                $(this).closest("button").click();
            });
            // bootbox.dialog({ message: $scope.Labels.ResponseDocumentNotUploaded, title: "" });
            showLssNotification('Info', $scope.Labels.ResponseDocumentNotUploaded, 'error');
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

            } else if ((e.files[0].size > FileMaxSize) == 1) {
                message = message + "\u2022" + " " + e.files[0].name + " file size exceeds the maximum limit. Maximum file size upload is " + FileMaxSize / (1024 * 1024) + ' MB.<br />'
                setTimeout(function () {
                    bootbox.alert({
                        message: message, title: "Warning", className: "Upload"
                    });
                    //showLssNotification("", message, 'warning');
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
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply(function () {
                    $scope.hideLoading = false;
                });
            }

            // bootbox.dialog({ message: $scope.Labels.ResponseDocumentUploaded + e.response, title: "" });
            showLssNotification('Info', $scope.Labels.ResponseDocumentUploaded + e.response, 'error');

            $(".k-upload-files.k-reset").find("li").remove();
            $("span.k-delete").each(function () {
                $(this).closest("button").click();
            });
            var grid = $("#GridOptions").data("kendoGrid").dataSource
            grid.read();

            $("#documentName").val('');
            $("#description").val('');
        }

        function onUpload(e) {
            var validator = $(".docuploadform").kendoValidator().data("kendoValidator");

            if (validator.validate()) {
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
                var Type;
                var iEnvId = profileData.EnvId;
                var UserId = profileData.EmployeeId;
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


                Size = e.files[0].size;
                var len = e.files[0].extension.length;
                Extension = (e.files[0].extension.toLowerCase()).substring(1, len);
                e.sender.options.async.saveUrl = "" + uploadResponseDocumentAPI
                    + "?" + commonLssService.IsmUrlEncode("envId=" + iEnvId + "&matterId=" + matterId + "&docName=" + documentName.replace("'", "\'").replace(/#/g, "%23")
                    + "&fileName=" + Name.replace("'", "\'").replace("&#39;", "\'").replace(/#/g, "%23") + "&authorName=" + author + "&fileDesc=" + description
                    + "&fileKeywords='' &userId=" + UserId + "&contentType=" + Type
                    + "&contentLength=" + Size + "&docTypeID=1&authorDate="
                    + authordate + "&fileExt=" + Extension + "&invoiceID="
                    + invoiceID + "");
            }
        }

        var docGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Appeal Document Grid Export'));
        //file upload grid datasource
        var DocumentDataSource = new kendo.data.DataSource({
            transport: {
                read: {
                    url: getLFResponseDocumentAPI,
                    dataType: "json",
                    cache: false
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
            pageSize: docGridOptions.pageable.pageSize

        });

        //fileupload grid
        $("#GridOptions").kendoGrid({
            dataSource: DocumentDataSource,
            sortable: docGridOptions.sortable,
            pageable: docGridOptions.pageable,
            columnMenu: docGridOptions.columnMenu,
            selectable: docGridOptions.selectable,
            scrollable: docGridOptions.scrollable,
            groupable: docGridOptions.groupable,
            reorderable: docGridOptions.reorderable,
            filterable: docGridOptions.filterable,
            columnMenuInit: docGridOptions.columnMenuInit,
            dataBound: gridDataBound,
            columns: [
                  { field: "DocmanFileDetailId", title: "DocmanFileDetailId", hidden: true },
                  //{ field: "Version", title: $scope.Labels.ResponseGridVersion },
                  { field: "UploadedDate", title: $scope.Labels.ResponseGridDate },
                  { field: "UploadedName", title: $scope.Labels.ResponseGridAuthor },
                  { field: "DocmanName", template: $("#DownloadDocument").html(), title: $scope.Labels.ResponseGridDocumentName },
                 // { field: "FileDescription", title: $scope.Labels.ResponseGridFileDescription },

                  { template: $("#DeleteDocument").html(), title: " " }
            ]
        });

        //fileupload grid databound function
        function gridDataBound(e) {
            commonLssService.CheckGrid('LSS response Line item Document Grid Export', 'GridOptions');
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
                // bootbox.dialog({ message: $scope.Labels.ResponseDocumentDeleted, title: "" });
                showLssNotification('Info', $scope.Labels.ResponseDocumentDeleted, 'error');

            }).error(function (data) {

            });
        }


        //function to download document detail
        function downloaddocument(e) {
            fileDetailId = parseInt(e.target.id);
            Env = Env;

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
                var filename = str || 'download.bin';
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


        //function is called on click of Release and Return button
        $scope.ReleaseResponseLock = function () {
            $http({
                method: 'GET',
                cache: false,
                url: releaseResponseInvoice,
                params: {
                    envId: Env,
                    invoiceIds: invoiceID,
                    empId: EmployeeId
                }

            }).success(function (data) {

                //will return to invoice Response Home Page
                window.location.href = returnFullUrl('/Invoice/ResponseHome');

            }).error(function (data) {

            });
        }


        //function is called on click of  Return button
        $scope.ReturnResponse = function () {
            //will return to invoice Response Home Page
            window.location.href = returnFullUrl('/Invoice/ResponseHome');
        }


        $scope.OpenDocument = function(Liseq)
        {
            var params = {
                "LiSeq": Liseq
            };
            commonLssService.setPopupParameters(params);
            var _url = returnAppUrl(true) + "/Views/Invoice/ResponseLineItems/ResponseLineItemDocumentUpload.html?POPUP=true";
            commonLssService.showInModalWindow($("#ResponseUploadDocument"), $scope.ResponseUploadDocument,"Response Upload Document", _url, $(window).width() - 500 + "px", $(window).height() - 100 + "px", null, $scope.OnDocClose);
        }
        $scope.OnDocClose = function ()
        {
            var grid = $("#lineitemgrid").data("kendoGrid")
            grid.dataSource.read();
        }

        //function is called on click of complete button
        $scope.CompleteResponse = function () {
            $.ajax({
                url: isPhaseResolutionAPI,                   //LSS-7265
                async: false,
                data: {
                    envId: Env,
                    invoiceId: invoiceID,
                    phaseCode: 'RES'
                },
                dataType: "json",
                success: function (result) {
                    if (result == false) {
                        showLssNotification($scope.Labels.LegalSolutionSuite, "Invoice " + invoiceID + " is no longer available for response.", 'danger');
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
                                ResponseInd = result;
                                ResponseComment()
                            }
                        });
                    }
                }
            });
        }

        //function to check if atleast one line item has Response comment
        function ResponseComment() {

            $.ajax({
                url: getResponseLineitemAPI,
                data: {
                    envId: Env,
                    employeeId: EmployeeId,
                    invoiceIds: _invoiceId
                },
                dataType: "json",
                cache: false,
                success: function (Data) {
                    var length = Data.length;
                    for (i = 0; i < length; i++) {

                        if (Data[i].AppealInd === "Y") {
                            ResponseCommentInd = true;
                            break;
                        }

                    }
                    if (ResponseInd === "Y") {
                        //will call function which will open email pop up
                        if (ResponseCommentInd === true) {
                            ResponseEmailConfirmation()
                        }
                        else {
                            // bootbox.dialog({ message: $scope.Labels.ResponseCommentMandatory, title: "" });
                            showLssNotification('Info', $scope.Labels.ResponseCommentMandatory, 'error');
                        }

                    }
                    else {

                        //will call complete invoice api without sending email
                        if (ResponseCommentInd === true) {
                            $scope.CompleteResponsewithoutemail()
                        }
                        else {
                            //bootbox.dialog({ message: $scope.Labels.ResponseCommentMandatory, title: "" });
                            showLssNotification('Info', $scope.Labels.ResponseCommentMandatory, 'error');
                        }

                    }
                }
            });
        }


        //function to call api when email indicator is not "Y"S
        $scope.CompleteResponsewithoutemail = function () {
            $.ajax({
                url: completeAppealwithoutEmail,
                data: {
                    envId: Env,
                    xEmployeeId: EmployeeId,
                    invoiceid: invoiceID,
                    xMilestone: "AFR",
                    xLockedId: 0,
                    xAssignedEmpId: 0
                },
                dataType: "json",
                cache: false,
                success: function (result) {
                    //will return to invoice Response Home Page
                    window.location.href = returnFullUrl('/Invoice/ResponseHome');
                }
            });

        }


        //Response Email Window Popup
        function ResponseEmailConfirmation() {
            $('#EmailInd').prop('checked', true);
            $("#ResponseNotification").kendoWindow({
                modal: true
            });

            var window = $("#ResponseNotification").data("kendoWindow");

            window.center();
            window.open();
        }


    //});

    function ValidateEmailAddress() {

        var ReportHeader = $("#ReportHeader")[0];
        var mailFrom = $("#ReportHeader").find("#mailFrom")[0];
        var mailTo = $("#ReportHeader").find("#mailTo")[0];
        var mailCC = $("#ReportHeader").find("#mailCC")[0];
        var mailBCC = $("#ReportHeader").find("#maillBCC")[0];
        var mailSubject = $("#ReportHeader").find("#subject")[0];
        mailFrom.val = localStorageService.get("userProfileData").UserEmail;
        var validator = commonLssService.EmailValidation(ReportHeader, mailFrom, mailTo, mailCC, mailBCC, mailSubject);
        return validator;
    }
}]);