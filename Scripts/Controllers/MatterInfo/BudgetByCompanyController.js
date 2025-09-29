angular.module("lssMvcApp", [])
lssMvcApp.controllerProvider.register("BudgetByCompanyCtrl", ['$scope', '$http', '$timeout', 'commonLssService', function ($scope, $http, $timeout, commonLssService) {
    updateTokens();
    commonLssService.setTitle("Budget By Company");

    //Local storage Variable
    var Env = localStorageService.get("userProfileData").EnvId;
    var MatterId = localStorageService.get("_matterId");
    var CompanyTypeCode = localStorageService.get("userProfileData").CompanyTypeCode;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var LFEmail = localStorageService.get("userProfileData").UserEmail;
    var matterName = localStorageService.get("MatterName");
    var claimNumber = localStorageService.get("ClaimNumber");
    //added for showing message when mettar is managed
    var MatterType = localStorageService.get("MatterType");
    var MatterMessageStatus = localStorageService.get("BudgetBycompanyMessage");
    var NotesInd;
    //for add note button
    var NotesIndicater;
    var Description;
    var saveAmount = 0;
    var saveDate = 0;
    var parid;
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

    var childcount = 0; //variable for storing child count of parent node
    var Totalamount = 0; //variable for storing total child amount of parent node
    var budgetObj; //variable for storing all changed/updated data of nodes
    var BudgetSaveUrl;
    var button = true; //variable to check if submit button is clicked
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

    //Budget Notification Indicator
    var BudgetLevelCd;
    var BudgetNotificationInd;
    var EmailInd;
    var ThresholdPercent;
    var colIdx;
    var colName;
    var row;
    $scope.PrevColumn;
    $scope.BudgetShow = true; //Variable to show different screens based on budget required indicator
    $scope.Showbutton = true; //variable for save and submit  button
    // $scope.Showconsultbutton = false;//variable for showing consult button
    $scope.Showversionbutton = true;//variable for version  button
    $scope.Shownotificationbutton = false;
    $scope.BudgetStaffStatus = false;
    $scope.BudgetHide = false;
    //added for notes
    $scope.ShowNotesbutton = false;

    $scope.ShowSavebutton = false;
    //added for notes
    $scope.ShowNotesbutton = false;
    // $scope.ShowPrintbutton = false;
    $scope.ShowCreateNewbutton = true;
    $scope.ShowClearData = false;
    $scope.Shownotificationbutton = false;
    $scope.disPrintbtn = true;
    // $scope.ClearBudgetByCompanyData = false;
    var currentDate = new Date();
    var day = currentDate.getDate();
    var month = currentDate.getMonth() + 1;
    var year = currentDate.getFullYear();
    var date = month + "/" + day + "/" + year;

    $scope.LabelsbyCompany = commonLssService.getCurrentLabels();
    $scope.Labels = commonLssService.getCurrentLabels();

    var Staffing = $scope.StaffInd;
    var version = 0;
    var status = $scope.SubmissionStatus;

    $scope.hideLoading = true;
    Onload();
    function Onload() {

        $.ajax({
            url: BudgetByCompanyDetail,
            data: {
                envId: Env,
                matterId: MatterId
            },
            dataType: "json",
            async: true,
            success: function (data) {
                BudgetData = data;
                if (BudgetData !== null && BudgetData.length > 0) {
                    if (BudgetData[0]["ChildrenId"] === "Phase" && BudgetData[0]["Descrip"] === "Fees") {
                        $scope.BudgetFees = BudgetData[0]["Amount"];
                    }
                    if (BudgetData[1]["ChildrenId"] === "Phase" && BudgetData[1]["Descrip"] === "Expenses") {
                        $scope.BudgetExpense = BudgetData[1]["Amount"];
                    }
                    if (BudgetData[2]["ChildrenId"] === "FeeExp" && BudgetData[2]["Descrip"] === "Matter") {
                        $scope.BudgetTotal = BudgetData[2]["Amount"];
                    }
                }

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
                            $scope.FinalizedFees = BudgetInvoiceData.FinalizedFees;
                            $scope.FinalizedExpense = BudgetInvoiceData.FinalizedExpense;
                            $scope.FinalizedTotal = BudgetInvoiceData.FinalizedTotal;
                            $scope.SubmittedFees = BudgetInvoiceData.SubmittedFees;
                            $scope.SubmittedExpense = BudgetInvoiceData.SubmittedExpense;
                            $scope.SubmittedTotal = BudgetInvoiceData.SubmittedTotal;

                            OnloadcreateBudgetChart();
                            $scope.hideLoading = false;
                            $scope.$apply();

                        }
                    });
            }
        });
    }

    function OnloadcreateBudgetChart() {
        var limit = $scope.BudgetTotal + 50;
        $("#BudgetChart").kendoChart({
            legend: {
                visible: true,
                position: 'bottom'
            },
            seriesDefaults: {
                type: "bar"
            },
            series: [{
                name: "Fees",
                data: [$scope.BudgetFees, $scope.FinalizedFees, $scope.SubmittedFees]
            }, {
                name: "Expense",
                data: [$scope.BudgetExpense, $scope.FinalizedExpense, $scope.SubmittedExpense]
            },
            {
                name: "Total",
                data: [$scope.BudgetTotal, $scope.FinalizedTotal, $scope.SubmittedTotal]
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
                categories: ["Budget Total", "Finalized Total", "Pending Total"],
                majorGridLines: {
                    visible: false
                }
            },
            tooltip: {
                visible: true,
                template: "#= series.name #: #= value #"
            }
        });
    }

    function amount() {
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
                $scope.FinalizedFees = BudgetInvoiceData.FinalizedFees;
                $scope.FinalizedExpense = BudgetInvoiceData.FinalizedExpense;
                $scope.FinalizedTotal = BudgetInvoiceData.FinalizedTotal;
                $scope.SubmittedFees = BudgetInvoiceData.SubmittedFees;
                $scope.SubmittedExpense = BudgetInvoiceData.SubmittedExpense;
                $scope.SubmittedTotal = BudgetInvoiceData.SubmittedTotal;
            }
        });

        $.ajax({
            url: BudgetByCompanyDetail,
            data: {
                envId: Env,
                matterId: MatterId
            },
            dataType: "json",
            async: false,
            success: function (data) {
                BudgetData = data;
                if (BudgetData !== null && BudgetData.length > 0) {
                    if (BudgetData[0]["ChildrenId"] === "Phase" && BudgetData[0]["Descrip"] === "Fees") {
                        $scope.BudgetFees = BudgetData[0]["Amount"];
                    }
                    if (BudgetData[1]["ChildrenId"] === "Phase" && BudgetData[1]["Descrip"] === "Expenses") {
                        $scope.BudgetExpense = BudgetData[1]["Amount"];
                    }
                    if (BudgetData[2]["ChildrenId"] === "FeeExp" && BudgetData[2]["Descrip"] === "Matter") {
                        $scope.BudgetTotal = BudgetData[2]["Amount"];
                    }
                }
            }
        });
    }

function createBudgetChart() {
    amount();
    var limit = $scope.BudgetTotal + 50;
    $("#BudgetChart").kendoChart({

        legend: {
            visible: true,
            position: 'bottom'
        },
        seriesDefaults: {
            type: "bar"
        },
        series: [{
            name: "Fees",
            data: [$scope.BudgetFees, $scope.FinalizedFees, $scope.SubmittedFees]
        }, {
            name: "Expense",
            data: [$scope.BudgetExpense, $scope.FinalizedExpense, $scope.SubmittedExpense]
        },
        {
            name: "Total",
            data: [$scope.BudgetTotal, $scope.FinalizedTotal, $scope.SubmittedTotal]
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
            categories: ["Budget Total", "Finalized Total", "Pending Total"],
            majorGridLines: {
                visible: false
            }
        },
        tooltip: {
            visible: true,
            template: "#= series.name #: #= value #"
        }
    });
}


    $(document).ready(function () {

        //check if metter type is ebilling or budget is selected in managed budget then message will displayed
        if (MatterType != "Ebilling" && MatterMessageStatus === "true") {
            $scope.BudgetbycompanymessageStatus = true;
            $scope.BudgetbycompanyshowStatus = false;
            return;
        }
        else {
            $scope.BudgetbycompanymessageStatus = false;
            $scope.BudgetbycompanyshowStatus = true;
        }
        BudgetDetailData();
        showApprovalStatus();
        //New Budget Create Function
        $scope.CreateNewCompanyBudget = function () {
            $http({
                method: 'GET',
                cache: false,
                url: CreateNewBudgetByCompany,
                params: {
                    envId: Env,
                    matterId: MatterId,
                    empId: EmployeeId

                }

            }).success(function (data) {
                var treelist = $("#treelist").data("kendoTreeList").dataSource;
                treelist.read();
                createBudgetChart();

            }).error(function (data) {

            });

        }

        $scope.ClearBudgetByCompanyData = function () {
            $http({
                method: 'GET',
                cache: false,
                url: ClearBudgetByCompanyData,
                params: {
                    envId: Env,
                    matterId: MatterId
                }

            }).success(function (data) {
                $scope.ShowSavebutton = false;
                $scope.disPrintbtn = true;
                $scope.ShowNotesbutton = false;

                $scope.ShowCreateNewbutton = true;
                $scope.ShowNotesbutton = false;
                var treelist = $("#treelist").data("kendoTreeList").dataSource;
                treelist.read();


            }).error(function (data) {

            });
            $scope.ShowClearData = false;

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
                url: getNotificationDataDivByCompany,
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


            //  dropdownlist.search(ThresholdPercent);

            var window = $("#BudgetNotification").data("kendoWindow");
            window.center();
            window.open();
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
                url: updateBudgetNotificationDataDivByCompany,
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



        //added for opening notes window
        $scope.openNotes = function () {
            return "Views/Matter/MatterInformation/Notes.htm";
        }
        //for show apporval status
        function showApprovalStatus() {

            $scope.showApprovalStatus = "";
            $http({
                method: 'GET',
                cache: false,
                url: GetBudgetApprovalStatusAPI,
                params: {
                    envId: Env,
                    matterId: MatterId,


                }

            }).success(function (data) {

                $scope.showApprovalStatus = data;

                console.log(data);


            }).error(function (data) {
                console.log(data);
            });





        }

        $scope.OpenNoteWindow = function () {
            var TypeCd;
            var ReferenceId;
            var _BudgetNotesData = [];
            TypeCd = 'BCO',
            ReferenceId = 0;
            _BudgetNotesData[0] = ReferenceId
            _BudgetNotesData[1] = NotesIndicater
            _BudgetNotesData[2] = TypeCd

            localStorageService.add("BudgetNotesData", JSON.stringify(_BudgetNotesData));
            var window = $("#NotesWindow").data("kendoWindow");
            window.center().open();
            window.refresh();
        }

        $scope.refreshNotes = function () {
            var treelist = $("#treelist").data("kendoTreeList").dataSource;

            treelist.read();
            return;
        }


        function BudgetDetailData() {
            //Kendo Tree Data source for budget
            var GriddataSource = new kendo.data.TreeListDataSource({
                transport: {
                    read: {
                        url: BudgetByCompanyDetail,
                        dataType: "json"
                    },

                    parameterMap: function (options, operation) {
                        if (operation === "read") {
                            return {
                                envId: Env,
                                matterId: MatterId
                            }

                        }

                    }
                },
                requestEnd: function (e) {
                    $scope.BudgetComapnyData = e.response.length;
                    if ($scope.BudgetComapnyData > 0) {
                        $scope.ShowSavebutton = true;
                        $scope.Shownotificationbutton = true;
                        $scope.ShowCreateNewbutton = false;
                        $scope.ShowClearData = true;
                        $scope.ShowNotesbutton = true;
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }
                    }
                },


                schema: {
                    model: {
                        id: "id",
                        parentId: "parentId",
                        fields: {
                            id: {},
                            parentId: { nullable: true }

                        }
                    }
                }
            });


            //Kendo Tree
            $("#treelist").kendoTreeList({
                dataSource: GriddataSource,
                height: 430,
                change: onChange,
                resizable: true,
                dataBound: listdatabound,

                selectable: "cell",

                columns: childGridCoulmns()

            });


            function childGridCoulmns() {
                var columns = [];

                columns[0] = {
                    title: " ",
                    template: $("#CdDesctemplate").html(),
                    width: "300px"

                };

                columns[1] =
               {
                   template: $("#Datetemplate").html(),
                   title: $scope.Labels.BudgetDate,
                   width: "120px"



               };
                columns[2] = {
                    template: $("#Amounttemplate").html(),
                    title: $scope.Labels.BudgetAmount,
                    width: "120px"



                };
                columns[3] = {
                    template: $("#Statustemplate").html(),
                    title: $scope.Labels.BudgetReview,
                    width: "120px"

                };

                return columns;
            };

            //Click event of Kendo Grid Column
            var grid = $("#treelist").data("kendoTreeList");
            $(grid.tbody).on("click", "td", function (e) {
                row = $(this).closest("tr");
                $scope.currentRow = row;
                //var rowIdx = $("tr", grid.tbody).index(row);
                colIdx = $("td", row).index(this);
                colName = $('#treelist').find('th').eq(colIdx).text();
                gridSelectButton();
            });

        }
        //For getting data of Primary Node on grid data bind
        function listdatabound(kendoEvent) {

            var grid = kendoEvent.sender;
            var status = $scope.SubmissionStatus;
            //Default Grid node expand on page load
            gridRows = grid._contentTree.children.length;
            var treelist = $("#treelist").data("kendoTreeList");
            var row = treelist.content.find("tr:visible").eq(0);
            if (row.length > 0) {
                treelist.expand(row);
            }
            length = kendoEvent.sender.dataSource._data.length;
            data = kendoEvent.sender.dataSource._data;

            for (var i = 0; i < length; i++) {
                var Descrip = data[i].Descrip;
                var parntId = data[i].parentId;
                var LevelId = data[i].LevelId;
                var NotesInd = data[i].NotesInd;
                $("#" + data[i].id + "a").show();
                $("#" + data[i].id + "p").hide();
                if (parntId === null) {
                    parentId = data[i].id;
                    NotesIndicater = data[i].NotesInd;
                    $scope.NotesIndicater = NotesIndicater;
                }


                else if (Descrip === "Fees" && LevelId === "FeeExp") {
                    parentIdFee = data[i].id;
                }
                else if (Descrip === "Expenses" && LevelId === "FeeExp") {
                    parentIdExp = data[i].id;
                }

            }

        }
        status = $scope.SubmissionStatus;
        function onChange(arg) {
            localStorageService.add("store", val);
            storedata = localStorageService.get("store");
            localStorageService.add("level", Level);
            storelevel = localStorageService.get("level");
            parid = this.dataItem(this.select()).parentId;
            val = this.dataItem(this.select()).id;
            Level = this.dataItem(this.select()).LevelId;
            NotesInd = this.dataItem(this.select()).NotesInd;
            Description = this.dataItem(this.select()).Descrip;
            $('td').removeClass('k-state-selected');
            gridSelect();
        }
        function gridSelect() {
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
        function isValidDate(date) {
            var valid = true;
            if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(date)) {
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

                $("#" + val + "nd").show();//here nd stands for datetextbox
                $("#" + val + "d").hide();//here d stands for datelabel

                $("#" + val + "nd").keydown(function (evt) {
                    var keycode = evt.charCode || evt.keyCode;
                    if (keycode == 9) {
                        $("#" + val + "nd").hide();
                        $("#" + val + "d").show();
                        textDate = ($("#" + val + "nd")[0].value);
                        if (textDate != 'none') {
                            if (isValidDate(textDate)) {
                                $("#" + val + "d")[0].innerText = textDate;
                                textAmount = $("#" + val + "l")[0].innerText;
                                PushData(val, textAmount, textDate, Level, 'P');
                            }
                            else {
                                // bootbox.dialog({ message: $scope.Labels.BudgetInvalidDate, title: "Alert" });
                                showLssNotification('Info', $scope.Labels.BudgetInvalidDate, 'error');
                                $("#" + val + "nd")[0].value = "none";
                                $("#" + val + "d")[0].innerText = "none";
                            }
                        }
                    }
                });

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
                        if (textDate != "none")
                            // bootbox.dialog({ message: $scope.Labels.BudgetInvalidDate, title: "Alert" })
                            showLssNotification('Info', $scope.Labels.BudgetInvalidDate, 'error');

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
                            // bootbox.dialog({ message: $scope.Labels.BudgetInvalidDate, title: "Alert" });
                            showLssNotification('Info', $scope.Labels.BudgetInvalidDate, 'error');
                            $("#" + val + "nd")[0].value = "none";
                            $("#" + val + "d")[0].innerText = "none";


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
                        } else {
                            $("#" + storedata + "nd")[0].value = $("#" + storedata + "d")[0].innerText;
                            //bootbox.dialog({ message: $scope.Labels.BudgetInvalidDate, title: "Alert" });
                            showLssNotification('Info', $scope.Labels.BudgetInvalidDate, 'error');
                        }


                        if (ValidateAmount(storedata)) {
                            textAmount = parseFloat($("#" + storedata + "t")[0].value);
                            textAmount = textAmount.toFixed(2);

                            if (textAmount !== $("#" + storedata + "l")[0].innerText) {
                                $("#" + storedata + "l")[0].innerText = textAmount;
                                textDate = $("#" + storedata + "d")[0].innerText;
                                PushData(storedata, textAmount, textDate, storelevel, 'P');

                                $("#" + storedata + "a").hide(); //Here a stands for agree
                                $("#" + storedata + "p").show(); //Here p stands for pending1
                                ParentAmountCal(storedata1);
                            }


                        }


                        else {
                            $("#" + storedata + "nd")[0].value = $("#" + storedata + "d")[0].innerText;
                            //bootbox.dialog({ message: $scope.Labels.BudgetInvalidDate, title: "Alert" })
                            showLssNotification('Info', $scope.Labels.BudgetInvalidDate, 'error');


                        }
                    }

                }


            }
        }

        // Function used to validate max and min ammount
        function ValidateAmount(storedata) {
            var _isvalidamount = true;

            if ($("#" + storedata + "t")[0].value === "" || isNaN($("#" + storedata + "t")[0].value) === true) {
                //bootbox.dialog({ message: $scope.Labels.BudgetInvalidAmount, title: "Alert" })
                showLssNotification('Info', $scope.Labels.BudgetInvalidAmount, 'error');
                $("#" + storedata + "t")[0].value = $("#" + storedata + "l")[0].innerText;
                _isvalidamount = false;
            }

            else if (parseFloat($("#" + storedata + "t")[0].value).toFixed(2) > 99999999.99) {
                //bootbox.dialog({ message: $scope.Labels.BudgetInvalidMaxAmount, title: "Alert" });
                showLssNotification('Info', $scope.Labels.BudgetInvalidMaxAmount, 'error');
                $("#" + storedata + "t")[0].value = $("#" + storedata + "l")[0].innerText;
                _isvalidamount = false;
            }


            else if (parseFloat($("#" + storedata + "t")[0].value).toFixed(2) < 0) {
                //bootbox.dialog({ message: $scope.Labels.BudgetInvalidAmount, title: "Alert" });
                showLssNotification('Info', $scope.Labels.BudgetInvalidAmount, 'error');
                $("#" + storedata + "t")[0].value = $("#" + storedata + "l")[0].innerText;
                _isvalidamount = false;
            }


            return _isvalidamount;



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
                    if (Level != "FeeExp" && !childHasdata && parid !== null && $("#" + parid + "l")[0] !== undefined  && $("#" + parid + "l")[0].innerText !== "0.00") {
                        bootbox.dialog({
                            message: $scope.Labels.PLNBC_PhaseTaskeditMsg,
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
                    //check amount isvalid or not
                    if (ValidateAmount(storedata)) {
                        textAmount = parseFloat($("#" + storedata + "t")[0].value);
                        textAmount = textAmount.toFixed(2);

                        if (textAmount !== $("#" + storedata + "l")[0].innerText) {
                            $("#" + storedata + "l")[0].innerText = textAmount;
                            textDate = $("#" + storedata + "d")[0].innerText;
                            PushData(storedata, textAmount, textDate, storelevel, 'P');

                            $("#" + storedata + "a").hide(); //Here a stands for agree
                            $("#" + storedata + "p").show(); //Here p stands for pending
                            ParentAmountCal(storedata1);
                        }


                    }

                    if (isValidDate(textDate)) {
                        $("#" + val + "d")[0].innerText = textDate;
                        textAmount = $("#" + val + "l")[0].innerText;
                        PushData(val, textAmount, textDate, Level, 'P');


                    }



                }

                //For checking if child node have amount,then parent node shld be non editable.

                if (document.getElementsByName(val).length !== 0) {
                    var currentElement = document.getElementsByName(val);
                    childcount = currentElement.length;


                    for (i = 1; i < childcount; i += 3) {
                        //if (document.getElementsByName(val)[i].innerText > 0.00) {
                        //    $("#" + val + "t").hide();
                        //    $("#" + val + "l").show();

                        //    break;
                        //}

                        if (parid !== null && $("#" + parid + "l")[0].innerText > 0 && showtext === 0 && $("#" + val + "l")[0].innerText !== "0.00")
                        {

                            var message;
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
                                        label: "Yes",
                                        callback: function () {
                                            $("#" + val + "t").show();
                                            $("#" + val + "l").hide();
                                            ClearChildAmounts(val);
                                        }
                                    },
                                    No: {
                                        label: "No",
                                        callback: function () {
                                            $("#" + val + "t").hide();
                                            $("#" + val + "l").show();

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

                    if ($("#" + val + "t")[0].value !== "" && ValidateAmount(val)) {

                        textAmount = parseFloat($("#" + val + "t")[0].value)
                        textAmount = textAmount.toFixed(2);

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

                    //check amount isvalid or not
                    if (ValidateAmount(storedata)) {
                        if ($("#" + storedata + "t")[0].value !== "") {
                            textAmount = parseFloat($("#" + storedata + "t")[0].value);
                            textAmount = textAmount.toFixed(2);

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

        function ResetChildAmounts(val,index) {
            if ($(document.getElementsByName(val)[index]).text() > 0.00) {
                element = $(document.getElementsByName(val)[index]);
                element.text("0.00");
                element.val(0);
                $("#" + element[0].id.substr(0, element[0].id.length - 1) + "t").val(0);
                childId = document.getElementsByName(val)[index].id;
                childval = childId.substr(0, childId.length - 1);
                if (document.getElementsByName(childval).length !== 0) {
                    childvalcount = document.getElementsByName(childval).length;
                    for (j = 1; j < childvalcount; j += 3) {
                        if ($(document.getElementsByName(childval)[j]).text() > 0.00) {
                            elementval = $(document.getElementsByName(childval)[j]);
                            elementval.text("0.00");
                            elementval.val(0);
                            $("#" + elementval[0].id.substr(0, elementval[0].id.length - 1) + "t").val(0);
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
            for (j = 0; j < 3; j++) {

                for (i = 0; i < length; i++) {
                    if (data[i].id === Id) {
                        pid = data[i].parentId;

                        childcount = document.getElementsByName(pid).length;

                        for (i = 1; i < childcount; i += 3) {
                            amount = parseFloat(document.getElementsByName(pid)[i].innerText)

                            Totalamount += amount;

                        }
                        if (pid !== null) {
                            //Totalamount = roundPercentage(Totalamount, 2);
                            Totalamount = Totalamount.toFixed(2);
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
            budgetObj = JSON.parse('{"id":' + labelid + ', "Date":"' + date + '",  "Amount":"' + textAmount + '", "Status":"' + BudgetStatus + '", "LevelId":"' + level + '", "MatterId":' + MatterId + ',"CPI":"N"}');
            //$scope.BudgetTrans.fetch(function () {

                $scope.BudgetTrans.pushUpdate(budgetObj);

            //})
        }


        //Save and submit button
        $scope.Save = function (id) {
            localStorageService.add('saveflag', 'Y');
            if (saveAmount === 1) {
                $("#" + val + "t").hide();
                $("#" + val + "l").show();
                //check amount isvalid or not
                if (ValidateAmount(val)) {
                    textAmount = parseFloat($("#" + val + "t")[0].value);
                    textAmount = textAmount.toFixed(2);
                    if (($("#" + val + "l")[0].innerText !== textAmount)) {
                        $("#" + val + "a").hide();
                        $("#" + val + "p").show();
                        $("#" + val + "l")[0].innerText = textAmount;
                        textDate = $("#" + val + "d")[0].innerText;
                        PushData(val, textAmount, textDate, Level, 'P');
                        ParentAmountCal(val);
                    }
                    BudgetDataSave(id);
                }
            }

            if (saveDate === 1) {
                $("#" + val + "nd").hide();
                $("#" + val + "d").show();
                textDate = ($("#" + val + "nd")[0].value);
                if (!(isValidDate(textDate)) && textDate != 'none') {
                    //bootbox.dialog({ message: $scope.Labels.BudgetInvalidDate, title: "Alert" });
                    showLssNotification('Info', $scope.Labels.BudgetInvalidDate, 'error');
                    $("#" + val + "nd")[0].value = "none";
                    $("#" + val + "d")[0].innerText = "none";
                }
                else {

                    if ($("#" + val + "d")[0].innerText !== textDate) {
                        $("#" + val + "d")[0].innerText = textDate;
                        textAmount = $("#" + val + "l")[0].innerText;
                        PushData(val, textAmount, textDate, Level, 'P');
                    }
                    BudgetDataSave(id);
                }

            }
        }

        function BudgetDataSave(id) {
            BudgetSaveUrl = BudgetByCompanySave;
            reviewedBy = CompanyTypeCode === 'L' ? 0 : EmployeeId;
            $scope.BudgetTrans.fetch(function () {
                var BudgetData = JSON.stringify(this.data());
                submitBudget(BudgetData)
                createBudgetChart();
            });

            //createBudgetChart();
        }

        function submitBudget(BudgetData) {
            $scope.hideLoading = true;
            $('#Save').attr('disabled', true);
            $.ajax({

                url: BudgetSaveUrl,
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
                    subStatus: BudgetSubStatus
                },
                async: false,
                success: function (result) {
                    var treelist = $("#treelist").data("kendoTreeList").dataSource;
                    treelist.read();
                    $scope.hideLoading = false;
                    var sOutputMsg = GenerateOutputMsg(result)
                    bootbox.dialog({
                        message: sOutputMsg, title: "Alert"
                    });
                    $('#Save').attr('disabled', false);

                },

                error: function (result) {
                    $scope.hideLoading = false;
                    //bootbox.dialog({ message: $scope.LabelsbyCompany.BudgetByCompanySaveFailure, title: "Alert" })
                    showLssNotification('Info', $scope.LabelsbyCompany.BudgetByCompanySaveFailure, 'error');

                }
            });
            loadBudgetByCompanyPrintData(Env, MatterId);
        }

        function GenerateOutputMsg(msgdata) {
            var sOutputMsg = $scope.LabelsbyCompany.PLNBC_DOCSUCCSUBMSG;
            msgdata = msgdata.split("|");

            if (msgdata[0] == "true" || msgdata[0] == "True")
                sOutputMsg = sOutputMsg + " " + $scope.LabelsbyCompany.PLNBC_DOCNOTMSG + " " + msgdata[1] + " [" + msgdata[2] + "]";
            else if ((msgdata[3] == "true" || msgdata[3] == "True") && msgdata[4] != "")
                sOutputMsg = sOutputMsg + " " + $scope.LabelsbyCompany.PLNBC_DOCUNABLENOTMSG + " " + "<br/>" + msgdata[4];
            else if (msgdata[3] == "true" || msgdata[3] == "True")
                sOutputMsg = sOutputMsg + " " + $scope.LabelsbyCompany.PLNBC_DOCUNABLENOTMSG;
            else
                sOutputMsg = sOutputMsg + " " + $scope.LabelsbyCompany.PLNBC_EMAILOFFMSG;

            return sOutputMsg
        }

        loadBudgetByCompanyPrintData(Env, MatterId);

        function loadBudgetByCompanyPrintData(Env, MatterId) {
            $http({
                method: 'GET',
                cache: false,
                url: BudgetByCompanyPrint,
                params: {
                    envId: Env,
                    matterId: MatterId,

                }

            }).success(function (data) {
                if (showPrintData(data)) {
                    $scope.disPrintbtn = true;
                }
                else {
                    $scope.disPrintbtn = false;
                }
                localStorageService.add("BudgetPrint", data);
                // showApprovalStatus();

            }).error(function (data) {

            });
        }
        //Budget Print Function

        var budgData = [];
        function showPrintData(budgData) {
            var flag = false;
            var toatlamt = 0;
            if (typeof budgData.fee == 'undefined') {
                flag = true;
            }
            else {
                for (var a = 0; a < budgData.fee.length; a++) {
                    toatlamt = toatlamt + budgData.fee[a].Amount;
                }
                if (toatlamt === 0) {
                    flag = true;
                }
                else {
                    flag = false;
                }
            }
            return flag;
        }

        $scope.Print = function () {
            var PrintableData = localStorageService.get("BudgetPrint");
            if (PrintableData !== null) {
                PrintBudgetByCompany(PrintableData);
            }
        }




        function PrintBudgetByCompany(data) {
            var printWindow = window.open('', '', 'menubar=0,location=0,status=1,scrollbars=1,left=250,height=500,width=700');
            printWindow.document.write('<html><head><title></title>');
            printWindow.document.write('</head><body >');
            printWindow.document.write(BudgetByCompanydetailHeader(data));
            printWindow.document.write(BudgetByCompanyHeader(data));
            printWindow.document.write(BudgetByCompany(data));

            printWindow.document.write('</body></html>');
            printWindow.document.close();
            printWindow.print();
        }

        function BudgetByCompanydetailHeader(data) {
            var body = document.body,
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
            //body.appendChild(tbl);
            return tbl.outerHTML;
        }

        function BudgetByCompanyHeader(data) {
            var body = document.body,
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

            //var tr = tbl.insertRow();
            //tr.style.border = '1px solid black';
            //tr.setAttribute('style', 'font-size:10px;color:#000000;FONT-FAMILY: Verdana, Helvetica, sans-serif;');
            //var td = tr.insertCell();
            //td.setAttribute('colspan', '16');
            //td.appendChild(document.createTextNode(data.matter[0].Descrip));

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
            //body.appendChild(tbl);
            return tbl.outerHTML;

        }

        function BudgetByCompany(data) {

            var body = document.body,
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

            var taskdetaillength = 0;
            if (data['task-details'] !== undefined)
                taskdetaillength = data['task-details'].length;
            for (var i = 0; i <= 1; i++) {
                tr = tbl.insertRow();
                //tr.setAttribute('class', 'budgetHeader')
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

                for (var j = 0 ; j < phaselength; j++) {
                    var taskDesc = "";
                    var type = "";
                    var taskInitial = "";
                    if (data.fee[i].Descrip.toLowerCase() == "expenses") {
                        taskDesc = "Expenses";
                        type = "E";
                        taskInitial = type;
                    }
                    else {
                        taskDesc = "Fees";
                        type = "L";
                        taskInitial = type + j;
                    }
                    if (data.fee[i].Descrip.indexOf(taskDesc) > -1 && data.phase[j].Cd.indexOf(type) > -1) {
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



                        for (var k = 0 ; k < tasklength; k++) {

                            if (data.phase[j].Cd.indexOf(taskInitial) > -1 && data.task[k].Cd.indexOf(taskInitial) > -1) {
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

                                for (var l = 0 ; l < taskdetaillength; l++) {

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
            //body.appendChild(tbl);
            return tbl.outerHTML;
        }

        //createBudgetChart();
    });

}]);